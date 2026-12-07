#!/usr/bin/env node
// Anti UI Slop v8.1.0-open-source ("Modular Zero-Shortcut Suite")
// 5-Second Offline Self-Test & Clean-VM Verification Suite (Zero Dependencies, 100% Cross-Platform)
//
// Usage:
//   node scripts/self-test-suite.mjs [--json] [--help|-h]

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_FILE = fileURLToPath(import.meta.url);
const SCRIPTS_DIR = path.dirname(THIS_FILE);
const SKILL_ROOT = path.dirname(SCRIPTS_DIR);

function printHelp() {
  process.stdout.write(`Anti UI Slop v8.1.0-open-source — Fast Offline Self-Test Suite
Verifies script & CLI syntax, MANIFEST & 6-skill Markdown link integrity, OLLAMA_SYSTEM_PROMPT.md
readability, browser probe compilation, --from-palette exact color preservation, Khronos/3D-debug
& Zero AI Digital Footprint hard bans, positive/negative count-finish linting, and SHA-256
anti-cheat receipt verification inside an auto-deleted temp directory.

Usage:
  node scripts/self-test-suite.mjs [--json] [--help|-h]

Exit codes:
  0  All checks passed
  1  One or more checks failed
`);
}

function runCheck(name, fn) {
  const t0 = Date.now();
  try {
    const details = fn();
    return { name, ok: true, ms: Date.now() - t0, details };
  } catch (err) {
    return { name, ok: false, ms: Date.now() - t0, error: err?.message || String(err) };
  }
}

function checkMarkdownLinks(absFile) {
  const text = fs.readFileSync(absFile, 'utf8');
  const dir = path.dirname(absFile);
  const mdLinkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let checked = 0;
  const broken = [];
  for (const m of text.matchAll(mdLinkRe)) {
    const raw = m[1].trim().split(/\s+/)[0];
    if (!raw || /^(https?:|mailto:|#|<)/i.test(raw)) continue;
    const clean = raw.split('#')[0];
    if (!clean) continue;
    checked += 1;
    if (!fs.existsSync(path.resolve(dir, clean))) {
      broken.push(raw);
    }
  }
  return { checked, broken };
}

function runSuite() {
  const startMs = Date.now();
  const checks = [];

  // 1. Syntax check on every .mjs file in scripts/ + bin/cli.mjs
  checks.push(runCheck('1. Syntax check (node --check on scripts/*.mjs + bin/cli.mjs)', () => {
    const mjsFiles = fs.readdirSync(SCRIPTS_DIR).filter((f) => f.endsWith('.mjs')).sort();
    assert.ok(mjsFiles.length >= 8, `Expected >= 8 .mjs scripts, found ${mjsFiles.length}`);
    for (const f of mjsFiles) {
      execFileSync(process.execPath, ['--check', path.join(SCRIPTS_DIR, f)], { stdio: 'pipe' });
    }
    const cliPath = path.join(SKILL_ROOT, 'bin', 'cli.mjs');
    let cliChecked = false;
    if (fs.existsSync(cliPath)) {
      execFileSync(process.execPath, ['--check', cliPath], { stdio: 'pipe' });
      cliChecked = true;
    }
    return { checkedScripts: mjsFiles.length, cliChecked, scripts: mjsFiles };
  }));

  // 2. MANIFEST.json entries + OLLAMA_SYSTEM_PROMPT.md + all 6 modular SKILL.md links & <= 125-line budget
  checks.push(runCheck('2. MANIFEST.json, OLLAMA_SYSTEM_PROMPT.md & 6-skill integrity', () => {
    const manifestPath = path.join(SKILL_ROOT, 'MANIFEST.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert.match(String(manifest.version || ''), /^8\.\d+\.\d+-open-source$/, `Expected MANIFEST version 8.x-open-source, got ${manifest.version}`);
    const corePaths = [
      ...(manifest.playbooks || []),
      ...(manifest.guidance || []),
      ...(manifest.scripts || []),
    ];
    const missingCore = corePaths.filter((rel) => !fs.existsSync(path.resolve(SKILL_ROOT, rel)));
    assert.equal(missingCore.length, 0, `Missing MANIFEST entries: ${missingCore.join(', ')}`);

    const ollamaPath = path.resolve(SKILL_ROOT, manifest.ollamaPrompt || 'OLLAMA_SYSTEM_PROMPT.md');
    assert.ok(fs.existsSync(ollamaPath), `Missing Ollama system prompt at ${ollamaPath}`);
    const ollamaText = fs.readFileSync(ollamaPath, 'utf8').trim();
    assert.ok(ollamaText.length > 200, 'OLLAMA_SYSTEM_PROMPT.md must be readable and non-empty');

    const modular = manifest.modularSkills || [];
    assert.equal(modular.length, 6, `Expected 6 modularSkills in MANIFEST.json, found ${modular.length}`);

    const skillSummaries = [];
    for (const entry of modular) {
      const repoCandidate = path.resolve(SKILL_ROOT, entry.path);
      const siblingCandidate = entry.siblingPath ? path.resolve(SKILL_ROOT, entry.siblingPath) : null;
      const resolved = fs.existsSync(repoCandidate)
        ? repoCandidate
        : (siblingCandidate && fs.existsSync(siblingCandidate) ? siblingCandidate : null);
      assert.ok(resolved, `Could not resolve ${entry.name} at ${entry.path}${entry.siblingPath ? ` or ${entry.siblingPath}` : ''}`);
      const text = fs.readFileSync(resolved, 'utf8');
      const lines = text.trimEnd().split(/\r?\n/).length;
      assert.ok(lines <= 125, `${entry.name}/SKILL.md exceeds 125 lines (${lines})`);
      assert.ok(text.startsWith('---\n') || text.startsWith('---\r\n'), `${entry.name}/SKILL.md missing YAML frontmatter`);
      assert.match(text, /version:\s*"8\.\d+\.\d+-open-source"/, `${entry.name}/SKILL.md missing 8.x-open-source version`);
      const links = checkMarkdownLinks(resolved);
      assert.equal(links.broken.length, 0, `${entry.name}/SKILL.md has broken links: ${links.broken.join(', ')}`);
      skillSummaries.push({ name: entry.name, lines, linksChecked: links.checked });
    }

    return {
      manifestCoreChecked: corePaths.length,
      ollamaPromptBytes: ollamaText.length,
      modularSkills: skillSummaries,
    };
  }));

  // 3. Browser probe compilation (dom-audit-probe.mjs + extract-site-dna.mjs)
  checks.push(runCheck('3. Pure-JS browser probe compilation (zero export keyword)', () => {
    const probes = [
      ['dom-audit-probe.mjs', '--print-dom-probe'],
      ['extract-site-dna.mjs', '--print-extractor'],
    ];
    const out = [];
    for (const [script, flag] of probes) {
      const src = execFileSync(process.execPath, [path.join(SCRIPTS_DIR, script), flag], { encoding: 'utf8' }).trim();
      assert.equal(/\bexport\b/.test(src), false, `${script} ${flag} must not contain 'export'`);
      const compiled = new Function(`return (${src})`)();
      assert.equal(typeof compiled, 'function', `${script} ${flag} failed to compile as JS function`);
      out.push({ script, flag, bytes: src.length, compiledType: typeof compiled });
    }
    return { probes: out };
  }));

  // 4 & 5. Offline CLI & anti-cheat simulation inside an auto-deleted OS temp directory
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'anti-ui-slop-selftest-'));
  try {
    checks.push(runCheck('4. Offline CLI simulation (--from-palette, Khronos/CSP, AI footprint, count-finish +/-)', () => {
      // 4A. design-intel.mjs --from-palette exact preservation
      const di = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'design-intel.mjs'),
        'esports tournament',
        '--from-palette',
        '#0B0E14,#141923,#F5F7FA,#98A2B3,#38BDF8',
        '--json',
      ], { encoding: 'utf8' });
      assert.equal(di.status, 0, `design-intel.mjs failed: ${di.stderr}`);
      const bp = JSON.parse(di.stdout);
      assert.equal(bp.palette.source, 'extracted-from-palette');
      assert.equal(bp.palette.exactPreserved, true);
      assert.equal(bp.palette.bg, '#0B0E14');
      assert.equal(bp.palette.surface, '#141923');
      assert.equal(bp.palette.accent, '#38BDF8');
      assert.equal(bp.palette.contrast.wcagPass, true);

      // 4B. search-uizze.mjs Khronos demo ban & --strict-csp guard
      const khronos = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'search-uizze.mjs'),
        '--check-url',
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
      ], { encoding: 'utf8' });
      assert.equal(khronos.status, 2, 'Khronos demo URL must exit 2');
      assert.match(khronos.stdout, /BLOCKED/);

      const csp = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'search-uizze.mjs'),
        '--check-url',
        'https://unpkg.com/@splinetool/viewer',
        '--strict-csp',
      ], { encoding: 'utf8' });
      assert.equal(csp.status, 2, '--strict-csp remote URL must exit 2');
      assert.match(csp.stdout, /BLOCKED/);

      // 4C. count-finish.mjs negative fixture (demo 3D, debug UI, rigid 100vh, svg-a11y, AI digital footprint)
      const badFile = path.join(tmpDir, 'bad-3d.html');
      fs.writeFileSync(badFile, `<!doctype html>
<html lang="en">
<head>
  <meta name="generator" content="ChatGPT Studio">
  <style>
    /* Header styles */
    .hero-wrapper-container { height: 100vh; }
  </style>
</head>
<body>
  <!-- Generated by AI -->
  <!-- Hero Section -->
  <section class="hero-wrapper-container magic-glow-card">
    <span>STUDIO PBR · KHRONOS GLTF 2.0 (CC-BY 4.0)</span>
    <h1>Telemetry Demo</h1>
    <span>Mesh: 15,452 tris</span>
    <span>5 PBR Maps (Albedo · Normal · MetalRough)</span>
    <svg width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" /></svg>
    <canvas data-3d-stage></canvas>
  </section>
  <script>
    // Handle button click
    const M = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb";
  </script>
</body>
</html>
`, 'utf8');

      const badRes = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'count-finish.mjs'),
        '--json',
        badFile,
      ], { encoding: 'utf8' });
      assert.equal(badRes.status, 1, 'bad-3d.html must fail count-finish.mjs with exit 1');
      const badJson = JSON.parse(badRes.stdout);
      const badRules = new Set((badJson.findings || []).map((f) => f.rule));
      for (const expectedRule of [
        'demo-3d-placeholder-asset',
        'visible-3d-debug-ui',
        'ai-digital-footprint',
        'ai-obvious-comment',
        'rigid-100vh',
        'svg-diagram-a11y',
      ]) {
        assert.ok(badRules.has(expectedRule), `Expected rule ${expectedRule} on bad-3d.html`);
      }

      // 4D. count-finish.mjs positive fixture (must pass --strict with 0 errors and 0 warnings, incl. 0 false positives on checkAiDigitalFootprint)
      const goodFile = path.join(tmpDir, 'clean.html');
      fs.writeFileSync(goodFile, `<!doctype html>
<html lang="en">
<head><style>
  /* Preserve 11px scrollbar legibility across Chromium and Firefox */
  @supports not selector(::-webkit-scrollbar) { :root { scrollbar-width: thin; scrollbar-color: #646D80 #0C0D11; } }
  ::-webkit-scrollbar { width: 11px; height: 11px; }
  ::-webkit-scrollbar-track { background: #0C0D11; }
  ::-webkit-scrollbar-thumb { background: #646D80; border: 2px solid #0C0D11; }
  .acoustic-stage { min-height: 100vh; min-height: 100dvh; }
</style></head>
<body>
  <main>
    <section class="acoustic-stage">
      <h1>Atelier Reference Monitor</h1>
      <svg width="320" height="200" viewBox="0 0 320 200" role="img" aria-label="Signal diagram">
        <title>Signal diagram</title>
        <rect width="320" height="200" />
      </svg>
      <canvas data-3d-stage></canvas>
      <button type="button">Inspect 3D</button>
    </section>
  </main>
  <footer>Model attribution CC-BY 4.0</footer>
  <script>
    // Avoid WebGL canvas tearing on Safari resize by loading local GLB asset
    const MODEL = "/assets/models/monitor.glb";
  </script>
</body>
</html>
`, 'utf8');

      const goodRes = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'count-finish.mjs'),
        '--require-scrollbar',
        '--strict',
        '--json',
        goodFile,
      ], { encoding: 'utf8' });
      assert.equal(goodRes.status, 0, `clean.html must pass --strict with exit 0; got: ${goodRes.stdout}`);
      const goodJson = JSON.parse(goodRes.stdout);
      assert.equal(goodJson.counts.errors, 0);
      assert.equal(goodJson.counts.warnings, 0);

      return {
        fromPalettePreserved: bp.palette.exactPreserved,
        khronosExit: khronos.status,
        strictCspExit: csp.status,
        badFixtureErrors: badJson.counts.errors,
        goodFixtureErrors: goodJson.counts.errors,
        goodFixtureWarnings: goodJson.counts.warnings,
      };
    }));

    checks.push(runCheck('5. Anti-cheat SHA-256 visual evidence verification', () => {
      // Two distinct valid 1x1 PNG buffers (different pixel colors -> different SHA-256)
      const pngTarget = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        'base64'
      );
      const pngDistinct = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
        'base64'
      );
      const targetPath = path.join(tmpDir, 'target.png');
      const cheatCopyPath = path.join(tmpDir, 'renamed-copy.png');
      const realRenderPath = path.join(tmpDir, 'rendered-1440x900.png');
      const srcPath = path.join(tmpDir, 'clean.html');
      const cheatReceipt = path.join(tmpDir, 'cheat-receipt.json');
      const validReceipt = path.join(tmpDir, 'valid-receipt.json');

      fs.writeFileSync(targetPath, pngTarget);
      fs.copyFileSync(targetPath, cheatCopyPath);
      fs.writeFileSync(realRenderPath, pngDistinct);

      // 5A. Cheat copy must be rejected (exit 1, matched by SHA-256)
      spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'build-visual-evidence.mjs'),
        '--out', cheatReceipt,
        '--scope', 'Self-test anti-cheat collision',
        '--platform', 'web',
        '--comparison', 'target',
        '--target', targetPath,
        '--source', srcPath,
        '--check', `hero|visual|1440x900|chromium|default|Renamed copy of target|${cheatCopyPath}`,
      ], { encoding: 'utf8' });
      const verifyCheat = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'verify-visual-evidence.mjs'),
        cheatReceipt,
      ], { encoding: 'utf8' });
      assert.equal(verifyCheat.status, 1, 'Renamed copy of target PNG must be rejected');
      assert.match(verifyCheat.stdout, /SHA-256/i);

      // 5B. Distinct rendered capture must pass (exit 0, ok: true)
      const buildValid = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'build-visual-evidence.mjs'),
        '--out', validReceipt,
        '--scope', 'Self-test valid independent render',
        '--platform', 'web',
        '--comparison', 'target',
        '--target', targetPath,
        '--source', srcPath,
        '--check', `hero|visual|1440x900|chromium|default|Independent rendered capture|${realRenderPath}`,
      ], { encoding: 'utf8' });
      assert.equal(buildValid.status, 0, `Valid receipt build failed: ${buildValid.stdout} ${buildValid.stderr}`);
      const verifyValid = spawnSync(process.execPath, [
        path.join(SCRIPTS_DIR, 'verify-visual-evidence.mjs'),
        validReceipt,
      ], { encoding: 'utf8' });
      assert.equal(verifyValid.status, 0, `Valid receipt verification failed: ${verifyValid.stdout}`);
      assert.equal(JSON.parse(verifyValid.stdout).ok, true);

      return { cheatRejectedExit: verifyCheat.status, validAcceptedExit: verifyValid.status };
    }));

    checks.push(runCheck('6. CLI Playwright MCP auto-config merge, preserve, invalid-JSON & --no-mcp', () => {
      const cliPath = path.join(SKILL_ROOT, 'bin', 'cli.mjs');
      if (!fs.existsSync(cliPath)) return { skipped: true };

      const fakeHome = path.join(tmpDir, 'fake-home');
      fs.mkdirSync(path.join(fakeHome, '.claude'), { recursive: true });
      fs.mkdirSync(path.join(fakeHome, '.cursor'), { recursive: true });
      fs.mkdirSync(path.join(fakeHome, '.trae'), { recursive: true });
      fs.mkdirSync(path.join(fakeHome, '.gemini'), { recursive: true });
      fs.mkdirSync(path.join(fakeHome, '.codeium', 'windsurf'), { recursive: true });

      // 6A. Valid existing Claude config with another MCP server -> must merge playwright cleanly
      const claudeCfg = path.join(fakeHome, '.claude.json');
      fs.writeFileSync(claudeCfg, JSON.stringify({
        theme: 'dark',
        mcpServers: { customTool: { command: 'node', args: ['tool.js'] } },
      }, null, 2), 'utf8');

      // 6B. Existing Cursor config with custom playwright entry -> must preserve untouched
      const cursorCfg = path.join(fakeHome, '.cursor', 'mcp.json');
      fs.writeFileSync(cursorCfg, JSON.stringify({
        mcpServers: { playwright: { command: 'custom-pw', args: ['--headless'] } },
      }, null, 2), 'utf8');

      // 6C. Corrupted Trae config -> must emit non-blocking warning and leave file untouched
      const traeCfg = path.join(fakeHome, '.trae', 'mcp.json');
      const badJsonRaw = '{ "mcpServers": { broken';
      fs.writeFileSync(traeCfg, badJsonRaw, 'utf8');

      const fakeEnv = {
        ...process.env,
        HOME: fakeHome,
        USERPROFILE: fakeHome,
        APPDATA: path.join(fakeHome, 'AppData', 'Roaming'),
        NO_COLOR: '1',
      };

      const runFull = spawnSync(process.execPath, [
        cliPath, '--yes', '--bundle', 'full', '--target', 'claude,cursor,trae', '--no-color',
      ], { encoding: 'utf8', env: fakeEnv });
      assert.equal(runFull.status, 0, `CLI full MCP install failed: ${runFull.stderr}\n${runFull.stdout}`);
      assert.match(runFull.stdout, /\[WARN\].*Trae IDE/);

      const claudeAfter = JSON.parse(fs.readFileSync(claudeCfg, 'utf8'));
      assert.equal(claudeAfter.theme, 'dark');
      assert.deepEqual(claudeAfter.mcpServers.customTool, { command: 'node', args: ['tool.js'] });
      assert.deepEqual(claudeAfter.mcpServers.playwright, { command: 'npx', args: ['-y', '@playwright/mcp@latest'] });

      const cursorAfter = JSON.parse(fs.readFileSync(cursorCfg, 'utf8'));
      assert.deepEqual(cursorAfter.mcpServers.playwright, { command: 'custom-pw', args: ['--headless'] });

      assert.equal(fs.readFileSync(traeCfg, 'utf8'), badJsonRaw, 'Malformed JSON must not be overwritten');

      // 6D. --no-mcp opt-out on Gemini CLI -> must NOT create ~/.gemini/settings.json
      const runNoMcp = spawnSync(process.execPath, [
        cliPath, '--yes', '--bundle', 'full', '--no-mcp', '--target', 'gemini', '--no-color',
      ], { encoding: 'utf8', env: fakeEnv });
      assert.equal(runNoMcp.status, 0, `CLI --no-mcp failed: ${runNoMcp.stderr}`);
      assert.equal(fs.existsSync(path.join(fakeHome, '.gemini', 'settings.json')), false);

      // 6E. --bundle core on Windsurf -> must NOT create mcp_config.json
      const runCore = spawnSync(process.execPath, [
        cliPath, '--yes', '--bundle', 'core', '--target', 'windsurf', '--no-color',
      ], { encoding: 'utf8', env: fakeEnv });
      assert.equal(runCore.status, 0, `CLI --bundle core failed: ${runCore.stderr}`);
      assert.equal(fs.existsSync(path.join(fakeHome, '.codeium', 'windsurf', 'mcp_config.json')), false);

      return { claudeMerged: true, cursorPreserved: true, traeWarnNonBlocking: true, noMcpSkipped: true, coreSkipped: true };
    }));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const totalMs = Date.now() - startMs;
  const passed = checks.filter((c) => c.ok).length;
  const failed = checks.length - passed;
  return {
    ok: failed === 0,
    totalMs,
    passed,
    failed,
    tempCleaned: !fs.existsSync(tmpDir),
    checks,
  };
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  printHelp();
  process.exit(0);
}

const asJson = args.includes('--json');
const result = runSuite();

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log('=== Anti UI Slop v8.1.0-open-source — Self-Test Suite ===');
  for (const c of result.checks) {
    console.log(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name} (${c.ms}ms)`);
    if (!c.ok) console.error(`       Error: ${c.error}`);
  }
  console.log(`\nTemp dir cleaned: ${result.tempCleaned}`);
  console.log(`Result: ${result.passed}/${result.checks.length} passed in ${result.totalMs}ms -> ${result.ok ? 'ALL SELF-TESTS PASSED' : 'FAILED'}`);
}

process.exit(result.ok && result.tempCleaned ? 0 : 1);
