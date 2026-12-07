#!/usr/bin/env node
// Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
// Builds a valid uizze.visual-evidence.v1 receipt by computing real SHA-256 digests
// for affected source files and captured image/video artifacts. Zero dependencies.
//
// Usage:
//   node build-visual-evidence.mjs --out <receipt.json> --scope "<text>"
//     --platform web|ios|android --comparison existing-system|target
//     [--target <imagePath>] --source <file> [--source <file> ...]
//     --check "<id>|<kind>|<WxH>|<envName>|<state>|<observed>|<mediaPath>[|<step1;step2>][|<status>]"
//     [--unresolved "<issue>"]

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyVisualEvidence } from './verify-visual-evidence.mjs';

function sha256File(absPath) {
  const bytes = readFileSync(absPath);
  if (!bytes.length) throw new Error(`File is empty: ${absPath}`);
  return { bytes, sha256: createHash('sha256').update(bytes).digest('hex') };
}

const VIDEO_QT_ATOMS = new Set(['ftyp', 'wide', 'moov', 'mdat']);

function detectMediaKind(bytes) {
  const isImage = (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
    || (bytes.length >= 3 && bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])))
    || (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP');
  if (isImage) return 'image';
  const isVideo = (bytes.length >= 8 && VIDEO_QT_ATOMS.has(bytes.toString('ascii', 4, 8)))
    || (bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])));
  if (isVideo) return 'video';
  throw new Error('Artifact is not a recognized PNG/JPEG/WebP image or MP4/MOV/WebM video.');
}

function relOrAbs(baseDir, filePath) {
  const abs = resolve(filePath);
  const rel = relative(baseDir, abs).replaceAll('\\', '/');
  return rel.startsWith('..') && resolve(baseDir, rel) !== abs ? abs : rel;
}

function printHelp() {
  console.log(`Anti UI Slop v8.0.0-open-source — Visual Evidence Receipt Builder
Usage: node build-visual-evidence.mjs [options]

Required:
  --out <path>              Output JSON path (e.g. ./artifacts/visual-evidence.json)
  --scope "<text>"          Surface & change verified
  --platform <p>            web | ios | android
  --comparison <c>          existing-system | target
  --source <file>           Repeatable: affected source/style/asset file
  --check "<spec>"          Repeatable pipe-separated spec:
                            id|kind|WxH|envName|state|observed|mediaPath[|step1;step2][|status]
                            kind: visual | interaction | motion
                            envKind auto-inferred from platform (browser/simulator) or prefix envName with "device:" / "simulator:" / "browser:"

Optional:
  --target <imagePath>      Required when --comparison target
  --unresolved "<text>"     Repeatable unresolved issue`);
}

function parseCheckSpec(spec, platform, baseDir) {
  const parts = spec.split('|');
  if (parts.length < 7) throw new Error(`Invalid --check spec (need >= 7 pipe-separated fields): ${spec}`);
  const [id, kind, dims, rawEnv, state, observed, mediaPath, rawSteps = '', rawStatus = 'pass'] = parts.map(p => p.trim());
  const dimMatch = dims.match(/^(\d+)x(\d+)$/i);
  if (!dimMatch) throw new Error(`Invalid dimensions "${dims}" in check "${id}" (expected WxH, e.g. 1440x900).`);
  let envKind = platform === 'web' ? 'browser' : 'simulator';
  let envName = rawEnv;
  const envPrefix = rawEnv.match(/^(browser|simulator|device):(.+)$/i);
  if (envPrefix) {
    envKind = envPrefix[1].toLowerCase();
    envName = envPrefix[2].trim();
  }
  const absMedia = resolve(mediaPath);
  const { bytes, sha256 } = sha256File(absMedia);
  const mediaKind = detectMediaKind(bytes);
  const steps = rawSteps ? rawSteps.split(';').map(s => s.trim()).filter(Boolean) : [];
  const check = {
    id,
    status: rawStatus || 'pass',
    state,
    environment: { kind: envKind, name: envName, width: Number(dimMatch[1]), height: Number(dimMatch[2]) },
    observed,
    artifacts: [{ path: relOrAbs(baseDir, absMedia), kind: mediaKind, sha256 }],
  };
  if (steps.length) check.steps = steps;
  return { requirement: { id, kind }, check };
}

function parseArgs(argv) {
  const opts = { out: '', scope: '', platform: 'web', comparison: 'existing-system', target: '', sources: [], checks: [], unresolved: [], help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--scope') opts.scope = argv[++i];
    else if (a === '--platform') opts.platform = argv[++i];
    else if (a === '--comparison') opts.comparison = argv[++i];
    else if (a === '--target') opts.target = argv[++i];
    else if (a === '--source') opts.sources.push(argv[++i]);
    else if (a === '--check') opts.checks.push(argv[++i]);
    else if (a === '--unresolved') opts.unresolved.push(argv[++i]);
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

export function buildVisualEvidence(opts) {
  const outAbs = resolve(opts.out);
  const baseDir = dirname(outAbs);
  mkdirSync(baseDir, { recursive: true });

  const sources = opts.sources.map(src => {
    const abs = resolve(src);
    const { sha256 } = sha256File(abs);
    return { path: relOrAbs(baseDir, abs), sha256 };
  });

  const requiredChecks = [];
  const checks = [];
  for (const spec of opts.checks) {
    const { requirement, check } = parseCheckSpec(spec, opts.platform, baseDir);
    requiredChecks.push(requirement);
    checks.push(check);
  }

  const receipt = {
    schemaVersion: 'uizze.visual-evidence.v1',
    scope: opts.scope,
    platform: opts.platform,
    sources,
    comparison: opts.comparison,
    ...(opts.comparison === 'target' && opts.target ? (() => {
      const absTarget = resolve(opts.target);
      const { bytes, sha256 } = sha256File(absTarget);
      return { target: { path: relOrAbs(baseDir, absTarget), kind: detectMediaKind(bytes), sha256 } };
    })() : {}),
    requiredChecks,
    checks,
    unresolved: opts.unresolved,
  };

  writeFileSync(outAbs, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
  const verification = verifyVisualEvidence(outAbs);
  return { outPath: outAbs, receipt, verification };
}

function isMain() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

if (isMain()) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.out || !opts.scope || !opts.sources.length || !opts.checks.length) {
      printHelp();
      process.exitCode = opts.help ? 0 : 1;
    } else {
      const res = buildVisualEvidence(opts);
      console.log(JSON.stringify({ outPath: res.outPath, verification: res.verification }, null, 2));
      process.exitCode = res.verification.ok ? 0 : 1;
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  }
}
