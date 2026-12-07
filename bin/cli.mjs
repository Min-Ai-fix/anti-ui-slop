#!/usr/bin/env node
// Anti UI Slop v8.1.0-open-source ("Modular Zero-Shortcut Suite")
// Zero-Dependency Interactive Terminal Installer (Node >= 18, Windows / macOS / Linux)
// Supports 15 AI Coding Clients & Local Environments (incl. Ollama Bridge + Playwright MCP Auto-Config)
//
// Usage:
//   npx anti-ui-slop
//   npx --allow-git=all github:Min-Ai-fix/anti-ui-slop
//   npm i -g anti-ui-slop && anti-ui-slop
//   node bin/cli.mjs [--yes] [--scope general|exclusive] [--bundle full|core]
//                    [--target claude,cursor,ollama,...] [--dir <path>]
//                    [--no-mcp] [--dry-run] [--no-color] [--help]

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const THIS_FILE = fileURLToPath(import.meta.url);
const REPO_ROOT = path.dirname(path.dirname(THIS_FILE));
const VERSION = '8.1.0-open-source';

const PLAYWRIGHT_MCP_SERVER = Object.freeze({
  command: 'npx',
  args: ['-y', '@playwright/mcp@latest'],
});

const SIBLING_SKILLS = [
  { name: 'ui-url-cloner', desc: '1:1 Live URL Cloning (Exact Colors, Structure & Motion)' },
  { name: 'ui-3d-spline', desc: 'Interactive 3D, Spline Viewer & Subject-Matched .glb' },
  { name: 'ui-qa-gate', desc: 'Isolated PLAN 3 QA, Deep A11y/Zoom 200% & SHA-256 Receipt' },
  { name: 'ui-native-mobile', desc: 'Native Android (Compose/M3) & iOS / visionOS (SwiftUI)' },
  { name: 'ui-diagrams-slides', desc: 'Editorial & Hand-Drawn (.excalidraw) Diagrams + 16:9 Decks' },
];

const CORE_FILES = [
  'SKILL.md',
  'OLLAMA_SYSTEM_PROMPT.md',
  'MANIFEST.json',
  'MODIFICATIONS.md',
  'LICENSE',
  'NOTICE',
  'README.md',
  'package.json',
];

const CORE_DIRS = ['reference', 'references', 'scripts', 'bin'];

const TARGET_ALIASES = Object.freeze({
  ollama: 'continue',
  'continue-dev': 'continue',
  'claude-code': 'claude',
  'gemini-cli': 'gemini',
  'openai-codex': 'codex',
  'codex-cli': 'codex',
  'github-copilot': 'copilot',
  'roo-code': 'roo',
  'kilo-code': 'kilocode',
  'zed-editor': 'zed',
  'trae-ide': 'trae',
});

function makePalette(useColor) {
  const wrap = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
  return {
    bold: wrap('1'),
    dim: wrap('2'),
    cyan: wrap('36'),
    brightCyan: wrap('96'),
    green: wrap('32'),
    brightGreen: wrap('92'),
    yellow: wrap('33'),
    brightYellow: wrap('93'),
    red: wrap('31'),
    magenta: wrap('35'),
    white: wrap('97'),
  };
}

function normalizePath(p) {
  const full = path.resolve(p).replace(/[\\/]+$/, '');
  return process.platform === 'win32' ? full.toLowerCase() : full;
}

function getVsCodeGlobalStorageDir(homeDir) {
  if (process.platform === 'win32') {
    const envAppData = process.env.APPDATA;
    const useEnvAppData = envAppData
      && normalizePath(envAppData).startsWith(normalizePath(homeDir));
    const appData = useEnvAppData ? envAppData : path.join(homeDir, 'AppData', 'Roaming');
    return path.join(appData, 'Code', 'User', 'globalStorage');
  }
  if (process.platform === 'darwin') {
    return path.join(homeDir, 'Library', 'Application Support', 'Code', 'User', 'globalStorage');
  }
  return path.join(homeDir, '.config', 'Code', 'User', 'globalStorage');
}

function detectLocalOllama(homeDir) {
  const hasOllamaDir = fs.existsSync(path.join(homeDir, '.ollama'));
  let cliVersion = null;
  try {
    const res = spawnSync('ollama', ['--version'], {
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    if (res.status === 0) {
      const out = `${res.stdout || ''}\n${res.stderr || ''}`;
      const verMatch = out.match(/(?:ollama|client)\s+version(?:\s+is)?\s+v?(\d+\.\d+(?:\.\d+)?)/i)
        || out.match(/\bv?(\d+\.\d+\.\d+)\b/);
      cliVersion = verMatch ? `v${verMatch[1]}` : 'CLI detected';
    }
  } catch {
    // ollama CLI not installed in PATH
  }
  return {
    detected: hasOllamaDir || Boolean(cliVersion),
    hasOllamaDir,
    cliVersion,
  };
}

function getClientCatalog(homeDir, ollamaStatus) {
  const vsCodeStorage = getVsCodeGlobalStorageDir(homeDir);
  return [
    {
      id: 'claude',
      name: 'Claude Code',
      detectDirs: [path.join(homeDir, '.claude')],
      skillDirs: [path.join(homeDir, '.claude', 'skills')],
      mcpConfigCandidates: [path.join(homeDir, '.claude.json')],
      mcpConfigDefault: path.join(homeDir, '.claude.json'),
    },
    {
      id: 'cursor',
      name: 'Cursor',
      detectDirs: [path.join(homeDir, '.cursor')],
      skillDirs: [path.join(homeDir, '.cursor', 'skills')],
      mcpConfigCandidates: [path.join(homeDir, '.cursor', 'mcp.json')],
      mcpConfigDefault: path.join(homeDir, '.cursor', 'mcp.json'),
    },
    {
      id: 'antigravity',
      name: 'Antigravity',
      detectDirs: [
        path.join(homeDir, '.gemini', 'antigravity'),
        path.join(homeDir, '.gemini', 'config'),
      ],
      skillDirs: [
        path.join(homeDir, '.gemini', 'antigravity', 'skills'),
        path.join(homeDir, '.gemini', 'config', 'skills'),
      ],
      mcpConfigCandidates: [
        path.join(homeDir, '.gemini', 'config', 'mcp_config.json'),
        path.join(homeDir, '.gemini', 'antigravity', 'mcp_config.json'),
      ],
      mcpConfigDefault: path.join(homeDir, '.gemini', 'config', 'mcp_config.json'),
    },
    {
      id: 'gemini',
      name: 'Gemini CLI',
      detectDirs: [path.join(homeDir, '.gemini')],
      skillDirs: [path.join(homeDir, '.gemini', 'skills')],
      mcpConfigCandidates: [path.join(homeDir, '.gemini', 'settings.json')],
      mcpConfigDefault: path.join(homeDir, '.gemini', 'settings.json'),
    },
    {
      id: 'codex',
      name: 'OpenAI Codex CLI',
      detectDirs: [path.join(homeDir, '.codex')],
      skillDirs: [path.join(homeDir, '.codex', 'skills')],
    },
    {
      id: 'windsurf',
      name: 'Windsurf',
      detectDirs: [path.join(homeDir, '.codeium', 'windsurf')],
      skillDirs: [path.join(homeDir, '.codeium', 'windsurf', 'skills')],
      mcpConfigCandidates: [path.join(homeDir, '.codeium', 'windsurf', 'mcp_config.json')],
      mcpConfigDefault: path.join(homeDir, '.codeium', 'windsurf', 'mcp_config.json'),
    },
    {
      id: 'copilot',
      name: 'GitHub Copilot',
      detectDirs: [path.join(homeDir, '.github')],
      skillDirs: [path.join(homeDir, '.github', 'skills')],
    },
    {
      id: 'cline',
      name: 'Cline',
      detectDirs: [
        path.join(homeDir, '.cline'),
        path.join(vsCodeStorage, 'saoudrizwan.claude-dev'),
      ],
      skillDirs: [path.join(homeDir, '.cline', 'skills')],
      mcpConfigCandidates: [
        path.join(homeDir, '.cline', 'data', 'settings', 'cline_mcp_settings.json'),
        path.join(vsCodeStorage, 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json'),
      ],
      mcpConfigDefault: path.join(homeDir, '.cline', 'data', 'settings', 'cline_mcp_settings.json'),
    },
    {
      id: 'roo',
      name: 'Roo Code',
      detectDirs: [
        path.join(homeDir, '.roo'),
        path.join(vsCodeStorage, 'rooveterinaryinc.roo-cline'),
      ],
      skillDirs: [path.join(homeDir, '.roo', 'skills')],
      mcpConfigCandidates: [
        path.join(vsCodeStorage, 'rooveterinaryinc.roo-cline', 'settings', 'mcp_settings.json'),
        path.join(homeDir, '.roo', 'mcp.json'),
      ],
      mcpConfigDefault: path.join(homeDir, '.roo', 'mcp.json'),
    },
    {
      id: 'kilocode',
      name: 'Kilo Code',
      detectDirs: [
        path.join(homeDir, '.kilocode'),
        path.join(vsCodeStorage, 'kilocode.kilo-code'),
      ],
      skillDirs: [path.join(homeDir, '.kilocode', 'skills')],
      mcpConfigCandidates: [
        path.join(vsCodeStorage, 'kilocode.kilo-code', 'settings', 'mcp_settings.json'),
        path.join(homeDir, '.kilocode', 'mcp.json'),
      ],
      mcpConfigDefault: path.join(homeDir, '.kilocode', 'mcp.json'),
    },
    {
      id: 'opencode',
      name: 'OpenCode',
      detectDirs: [path.join(homeDir, '.config', 'opencode')],
      skillDirs: [path.join(homeDir, '.config', 'opencode', 'skills')],
    },
    {
      id: 'continue',
      name: 'Continue.dev + Ollama',
      detectDirs: [path.join(homeDir, '.continue'), path.join(homeDir, '.ollama')],
      skillDirs: [path.join(homeDir, '.continue', 'skills')],
      isOllamaBridge: true,
    },
    {
      id: 'zed',
      name: 'Zed Editor',
      detectDirs: [path.join(homeDir, '.config', 'zed')],
      skillDirs: [path.join(homeDir, '.config', 'zed', 'prompts')],
    },
    {
      id: 'trae',
      name: 'Trae IDE',
      detectDirs: [path.join(homeDir, '.trae')],
      skillDirs: [path.join(homeDir, '.trae', 'skills')],
      mcpConfigCandidates: [path.join(homeDir, '.trae', 'mcp.json')],
      mcpConfigDefault: path.join(homeDir, '.trae', 'mcp.json'),
    },
    {
      id: 'aider',
      name: 'Aider',
      detectDirs: [path.join(homeDir, '.aider'), path.join(homeDir, '.aider.conf.yml')],
      skillDirs: [path.join(homeDir, '.aider', 'skills')],
      isAider: true,
    },
  ].map((client) => {
    const dirFound = client.detectDirs.some((d) => fs.existsSync(d))
      || client.skillDirs.some((d) => fs.existsSync(d));
    const installed = client.isOllamaBridge ? (dirFound || ollamaStatus.detected) : dirFound;
    return { ...client, installed };
  });
}

function resolveClientMcpPaths(client) {
  const candidates = client.mcpConfigCandidates || [];
  if (!candidates.length) return [];
  const existing = candidates.filter((p) => fs.existsSync(p));
  if (existing.length > 0) return existing;
  const withParent = candidates.find((p) => fs.existsSync(path.dirname(p)));
  if (withParent) return [withParent];
  return [client.mcpConfigDefault || candidates[0]];
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function mergePlaywrightMcpConfig(configPath, dryRun) {
  const entry = { command: PLAYWRIGHT_MCP_SERVER.command, args: [...PLAYWRIGHT_MCP_SERVER.args] };
  try {
    if (!fs.existsSync(configPath)) {
      const payload = `${JSON.stringify({ mcpServers: { playwright: entry } }, null, 2)}\n`;
      if (dryRun) {
        return { path: configPath, status: 'dry-run', action: 'create', message: 'Would create MCP config with playwright' };
      }
      fs.mkdirSync(path.dirname(configPath), { recursive: true });
      fs.writeFileSync(configPath, payload, 'utf8');
      return { path: configPath, status: 'created', action: 'create', message: 'Created MCP config with @playwright/mcp@latest' };
    }

    const raw = fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, '');
    let parsed;
    if (!raw.trim()) {
      parsed = {};
    } else {
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        return {
          path: configPath,
          status: 'warn',
          action: 'skip',
          message: `Invalid JSON (${err.message}) — skipped without modifying file`,
        };
      }
    }

    if (!isPlainObject(parsed)) {
      return {
        path: configPath,
        status: 'warn',
        action: 'skip',
        message: 'Root JSON value is not an object — skipped without modifying file',
      };
    }

    if (parsed.mcpServers !== undefined && !isPlainObject(parsed.mcpServers)) {
      return {
        path: configPath,
        status: 'warn',
        action: 'skip',
        message: '"mcpServers" is not a JSON object — skipped without modifying file',
      };
    }

    const servers = parsed.mcpServers ? { ...parsed.mcpServers } : {};
    if (Object.prototype.hasOwnProperty.call(servers, 'playwright')) {
      return {
        path: configPath,
        status: 'exists',
        action: 'preserve',
        message: 'playwright MCP already configured — preserved existing entry',
      };
    }

    const updated = { ...parsed, mcpServers: { ...servers, playwright: entry } };
    if (dryRun) {
      return { path: configPath, status: 'dry-run', action: 'merge', message: 'Would merge playwright into existing mcpServers' };
    }
    fs.writeFileSync(configPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
    return { path: configPath, status: 'merged', action: 'merge', message: 'Merged @playwright/mcp@latest into existing mcpServers' };
  } catch (err) {
    return {
      path: configPath,
      status: 'warn',
      action: 'skip',
      message: `Unable to update config (${err?.message || err}) — skipped safely`,
    };
  }
}

function configurePlaywrightMcp(mcpTargets, dryRun, c) {
  console.log('');
  console.log(c.bold('Playwright MCP Auto-Configuration (@playwright/mcp@latest):'));
  const seen = new Set();
  const results = [];

  for (const item of mcpTargets) {
    const norm = normalizePath(item.configPath);
    if (seen.has(norm)) continue;
    seen.add(norm);

    const res = mergePlaywrightMcpConfig(item.configPath, dryRun);
    results.push({ clientName: item.clientName, ...res });
    const displayPath = res.path.replace(os.homedir(), '~');

    if (res.status === 'created' || res.status === 'merged') {
      console.log(`  ${c.brightGreen('[OK]')} ${c.bold(item.clientName)} ${c.dim(`(${displayPath})`)} — ${res.message}`);
    } else if (res.status === 'exists') {
      console.log(`  ${c.yellow('[SKIP]')} ${c.bold(item.clientName)} ${c.dim(`(${displayPath})`)} — ${res.message}`);
    } else if (res.status === 'dry-run') {
      console.log(`  ${c.cyan('[DRY-RUN]')} ${c.bold(item.clientName)} ${c.dim(`(${displayPath})`)} — ${res.message}`);
    } else {
      console.log(`  ${c.brightYellow('[WARN]')} ${c.bold(item.clientName)} ${c.dim(`(${displayPath})`)} — ${res.message}`);
    }
  }

  const configured = results.filter((r) => r.status === 'created' || r.status === 'merged' || r.status === 'dry-run').length;
  const preserved = results.filter((r) => r.status === 'exists').length;
  const warnings = results.filter((r) => r.status === 'warn').length;
  console.log(
    `  ${c.dim(`MCP report: ${configured} configured · ${preserved} already present · ${warnings} warning(s)`)}`
  );
  return { results, configured, preserved, warnings };
}

function buildFallbackOllamaPrompt() {
  return `# Anti UI Slop v8.1.0 — Compact Local LLM System Prompt (Ollama / Open WebUI / Continue.dev)

- First-Viewport Knockout: intentional polarity, strong focal visual, zero lazy 2x2 AI hero boxes.
- Color & Type: 60-30-10 OKLCH ladder (--surface-0..4), WCAG >= 7:1 ink / >= 4.5:1 muted & CTA, 11px WebKit + Firefox thin scrollbar, multilingual 1.04-1.10 leading, exact --from-palette color lock.
- Zero AI Digital Footprint: zero obvious narration comments, zero giveaway class wrappers, zero LLM hype verbs.
- Real 3D & Motion: zero Khronos demo models (DamagedHelmet.glb) or visible tris/PBR Maps debug UI; use gsap.context() / Motion LayoutGroup + AnimatePresence + useReducedMotion().
- Diagrams & Responsive: 4px SVG grid or --style hand-drawn (.excalidraw v2); min-height: 100dvh, overflow-x: clip, >= 44px touch targets, 0px bleed (320px-1440px, 200% zoom).
`;
}

function ensureOllamaPromptContent() {
  const src = path.join(REPO_ROOT, 'OLLAMA_SYSTEM_PROMPT.md');
  if (fs.existsSync(src)) {
    return fs.readFileSync(src, 'utf8');
  }
  return buildFallbackOllamaPrompt();
}

function normalizeTargetId(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  return TARGET_ALIASES[clean] || clean;
}

function parseArgs(argv) {
  const opts = {
    yes: false,
    scope: null,
    bundle: null,
    targets: [],
    dir: null,
    noMcp: false,
    dryRun: false,
    noColor: Boolean(process.env.NO_COLOR),
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--yes' || a === '-y') opts.yes = true;
    else if (a === '--no-mcp') opts.noMcp = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--no-color') opts.noColor = true;
    else if (a === '--scope') {
      if (!argv[i + 1]) throw new Error('--scope requires "general" or "exclusive".');
      opts.scope = String(argv[++i]).toLowerCase();
    } else if (a.startsWith('--scope=')) {
      opts.scope = a.slice('--scope='.length).toLowerCase();
    } else if (a === '--bundle') {
      if (!argv[i + 1]) throw new Error('--bundle requires "full" or "core".');
      opts.bundle = String(argv[++i]).toLowerCase();
    } else if (a.startsWith('--bundle=')) {
      opts.bundle = a.slice('--bundle='.length).toLowerCase();
    } else if (a === '--target') {
      if (!argv[i + 1]) throw new Error('--target requires a comma-separated client list.');
      opts.targets.push(
        ...String(argv[++i]).split(',').map(normalizeTargetId).filter(Boolean)
      );
    } else if (a.startsWith('--target=')) {
      opts.targets.push(
        ...a.slice('--target='.length).split(',').map(normalizeTargetId).filter(Boolean)
      );
    } else if (a === '--dir') {
      if (!argv[i + 1]) throw new Error('--dir requires a target directory path.');
      opts.dir = path.resolve(argv[++i]);
    } else if (a.startsWith('--dir=')) {
      opts.dir = path.resolve(a.slice('--dir='.length));
    } else {
      throw new Error(`Unknown option "${a}". Run with --help for usage.`);
    }
  }

  if (opts.scope && !['general', 'exclusive'].includes(opts.scope)) {
    throw new Error(`Invalid --scope "${opts.scope}". Use "general" or "exclusive".`);
  }
  if (opts.bundle && !['full', 'core'].includes(opts.bundle)) {
    throw new Error(`Invalid --bundle "${opts.bundle}". Use "full" or "core".`);
  }
  return opts;
}

function printHelp(c) {
  console.log(`${c.bold(c.brightCyan('Anti UI Slop v8.1.0'))} ${c.dim('— Modular Zero-Shortcut Studio Installer (15 Clients + Playwright MCP)')}

${c.bold('Usage:')}
  npx anti-ui-slop [options]
  npx --allow-git=all github:Min-Ai-fix/anti-ui-slop [options]
  npm i -g anti-ui-slop && anti-ui-slop [options]
  node bin/cli.mjs [options]

${c.bold('Options:')}
  --yes, -y                  Non-interactive mode (uses supplied flags or recommended defaults)
  --scope <general|exclusive> Install for all detected clients (general) or chosen clients (exclusive)
  --bundle <full|core>       full = Core + 5 modular skills + 8 CLI scripts + OLLAMA_SYSTEM_PROMPT.md
                                    + auto-configured @playwright/mcp for compatible clients (default)
                             core = Core Web/SaaS/Redesign skill + CLI scripts + OLLAMA_SYSTEM_PROMPT.md
  --target <list>            Comma-separated clients (15 supported):
                             claude,cursor,antigravity,gemini,codex,windsurf,copilot,
                             cline,roo,kilocode,opencode,continue (alias: ollama),zed,trae,aider
  --dir <path>               Install directly into a custom skills root directory (ideal for CI/VM)
  --no-mcp                   Skip automatic @playwright/mcp configuration when installing Full Studio Suite
  --dry-run                  Simulate installation without writing files; run read-only health check
  --no-color                 Disable ANSI terminal colors
  --help, -h                 Show this help

${c.bold('Examples:')}
  npx anti-ui-slop
  node bin/cli.mjs --yes --bundle full --target claude,cursor,ollama
  node bin/cli.mjs --yes --bundle full --no-mcp --target claude
  node bin/cli.mjs --yes --bundle full --dir ./_tmp_cli_test
  node bin/cli.mjs --yes --dry-run`);
}

function printBanner(c) {
  const top = '╭──────────────────────────────────────────────────────────────────────╮';
  const bot = '╰──────────────────────────────────────────────────────────────────────╯';
  console.log('');
  console.log(c.brightCyan(top));
  console.log(
    c.brightCyan('│')
    + '  '
    + c.bold(c.white('Anti UI Slop v8.1.0'))
    + c.dim(' — ')
    + c.brightGreen('Modular Zero-Shortcut Studio Installer')
    + '        '
    + c.brightCyan('│')
  );
  console.log(
    c.brightCyan('│')
    + '  '
    + c.dim('Zero-dep TUI · 15 Clients · Playwright MCP · Ollama · OKLCH · QA    ')
    + c.brightCyan('│')
  );
  console.log(c.brightCyan(bot));
  console.log('');
}

function printDetectedClients(clients, ollamaStatus, c) {
  console.log(c.bold('Detected AI Coding Clients & Local Environments (15 supported):'));
  clients.forEach((cl, idx) => {
    const rawBadge = (cl.installed ? '[INSTALLED]' : '[not found]').padEnd(13, ' ');
    const badge = cl.installed ? c.bold(c.brightGreen(rawBadge)) : c.dim(rawBadge);
    const num = c.cyan(`${String(idx + 1).padStart(2, ' ')}.`);
    const padded = cl.name.padEnd(22, ' ');
    const targetPreview = cl.skillDirs
      .map((d) => d.replace(os.homedir(), '~'))
      .join(' + ');
    const mcpTag = cl.mcpConfigCandidates?.length ? c.cyan(' [MCP]') : '';
    const extraNote = cl.isOllamaBridge && ollamaStatus.detected
      ? c.brightYellow(` [Ollama${ollamaStatus.cliVersion ? `: ${ollamaStatus.cliVersion}` : ' ~/.ollama'}]`)
      : '';
    console.log(`  ${num} ${c.bold(padded)} ${badge} ${c.dim(targetPreview)}${mcpTag}${extraNote}`);
  });
  console.log('');
}

function resolveSiblingSource(modName) {
  const bundled = path.join(REPO_ROOT, 'skills', modName);
  if (fs.existsSync(path.join(bundled, 'SKILL.md'))) return bundled;
  const sibling = path.join(path.dirname(REPO_ROOT), modName);
  if (fs.existsSync(path.join(sibling, 'SKILL.md'))) return sibling;
  throw new Error(`Missing modular skill "${modName}" (expected skills/${modName}/SKILL.md).`);
}

function copyDirClean(srcDir, destDir) {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.cpSync(srcDir, destDir, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== '.git' && base !== 'node_modules' && !base.startsWith('_tmp_');
    },
  });
}

function installToRoot(entry, bundle, dryRun, c) {
  const { dir: destRoot, isOllamaBridge } = entry;
  const coreDest = path.join(destRoot, 'anti-ui-slop');
  console.log(`${c.brightCyan('→')} Target root: ${c.bold(destRoot)}`);

  // 1. Install core anti-ui-slop
  if (normalizePath(REPO_ROOT) === normalizePath(coreDest)) {
    console.log(`  ${c.yellow('[SKIP]')} anti-ui-slop already located at source path`);
  } else if (dryRun) {
    console.log(`  ${c.cyan('[DRY-RUN]')} Copy core anti-ui-slop -> ${coreDest}`);
  } else {
    fs.mkdirSync(coreDest, { recursive: true });
    for (const f of CORE_FILES) {
      const src = path.join(REPO_ROOT, f);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(coreDest, f));
    }
    const ollamaDest = path.join(coreDest, 'OLLAMA_SYSTEM_PROMPT.md');
    if (!fs.existsSync(ollamaDest)) {
      fs.writeFileSync(ollamaDest, ensureOllamaPromptContent(), 'utf8');
    }
    const localAdaptSrc = path.join(REPO_ROOT, 'local-adaptations.md');
    const localAdaptDst = path.join(coreDest, 'local-adaptations.md');
    if (fs.existsSync(localAdaptSrc) && !fs.existsSync(localAdaptDst)) {
      fs.copyFileSync(localAdaptSrc, localAdaptDst);
    }
    for (const d of CORE_DIRS) {
      const src = path.join(REPO_ROOT, d);
      if (fs.existsSync(src)) copyDirClean(src, path.join(coreDest, d));
    }
    console.log(`  ${c.brightGreen('[OK]')} Installed ${c.bold('anti-ui-slop')} core + ${c.bold('OLLAMA_SYSTEM_PROMPT.md')}`);
  }

  // 2. When targeting Continue.dev / Local Ollama bridge, also mirror compact prompt at root for one-click loading
  if (isOllamaBridge) {
    const bridgePromptPath = path.join(destRoot, 'OLLAMA_SYSTEM_PROMPT.md');
    if (dryRun) {
      console.log(`  ${c.cyan('[DRY-RUN]')} Write Ollama/Continue prompt -> ${bridgePromptPath}`);
    } else {
      fs.mkdirSync(destRoot, { recursive: true });
      fs.writeFileSync(bridgePromptPath, ensureOllamaPromptContent(), 'utf8');
      console.log(`  ${c.brightGreen('[OK]')} Generated ${c.bold('OLLAMA_SYSTEM_PROMPT.md')} for Ollama / Open WebUI / Continue`);
    }
  }

  // 3. Install 5 modular sibling skills when bundle === 'full'
  if (bundle === 'full') {
    for (const mod of SIBLING_SKILLS) {
      const srcMod = resolveSiblingSource(mod.name);
      const destMod = path.join(destRoot, mod.name);
      if (normalizePath(srcMod) === normalizePath(destMod)) {
        console.log(`  ${c.yellow('[SKIP]')} ${mod.name} already located at source path`);
      } else if (dryRun) {
        console.log(`  ${c.cyan('[DRY-RUN]')} Copy ${mod.name} -> ${destMod}`);
      } else {
        copyDirClean(srcMod, destMod);
        console.log(`  ${c.brightGreen('[OK]')} Installed ${c.bold(mod.name)}`);
      }
    }
  }
}

function runHealthCheck(checkRoot, bundle, dryRun, c) {
  console.log('');
  console.log(c.bold('Post-Install Verification:'));

  const coreDir = dryRun ? REPO_ROOT : path.join(checkRoot, 'anti-ui-slop');
  const scriptsDir = path.join(coreDir, 'scripts');
  const mjsFiles = fs.readdirSync(scriptsDir).filter((f) => f.endsWith('.mjs')).sort();

  for (const f of mjsFiles) {
    execFileSync(process.execPath, ['--check', path.join(scriptsDir, f)], { stdio: 'pipe' });
  }
  const cliPath = path.join(coreDir, 'bin', 'cli.mjs');
  if (fs.existsSync(cliPath)) {
    execFileSync(process.execPath, ['--check', cliPath], { stdio: 'pipe' });
  }
  console.log(`  ${c.brightGreen('[PASS]')} node --check verified ${c.bold(String(mjsFiles.length))} scripts/*.mjs + bin/cli.mjs`);

  const coreSkillPath = path.join(coreDir, 'SKILL.md');
  const coreLines = fs.readFileSync(coreSkillPath, 'utf8').trimEnd().split(/\r?\n/).length;
  console.log(`  ${c.brightGreen('[PASS]')} anti-ui-slop/SKILL.md readable (${coreLines} lines)`);

  const ollamaPromptPath = path.join(coreDir, 'OLLAMA_SYSTEM_PROMPT.md');
  const ollamaLines = fs.readFileSync(ollamaPromptPath, 'utf8').trimEnd().split(/\r?\n/).length;
  console.log(`  ${c.brightGreen('[PASS]')} OLLAMA_SYSTEM_PROMPT.md readable (${ollamaLines} lines)`);

  let skillCount = 1;
  if (bundle === 'full') {
    for (const mod of SIBLING_SKILLS) {
      const modDir = dryRun ? resolveSiblingSource(mod.name) : path.join(checkRoot, mod.name);
      const modPath = path.join(modDir, 'SKILL.md');
      const lines = fs.readFileSync(modPath, 'utf8').trimEnd().split(/\r?\n/).length;
      console.log(`  ${c.brightGreen('[PASS]')} ${mod.name}/SKILL.md readable (${lines} lines)`);
      skillCount += 1;
    }
  }

  return { scriptsVerified: mjsFiles.length, skillsVerified: skillCount, coreDir, ollamaPromptPath };
}

function printHappyCelebration(summary, bundle, dryRun, targetEntries, ollamaStatus, mcpReport, c) {
  console.log('');
  console.log(c.brightCyan('      ╔══════════════════════════════╗'));
  console.log(c.brightCyan('      ║') + c.bold(c.brightGreen('   ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄   ')) + c.brightCyan('║'));
  console.log(c.brightCyan('      ║') + c.bold(c.brightGreen('   █                      █   ')) + c.brightCyan('║'));
  console.log(c.brightCyan('      ║') + c.bold(c.brightGreen('   █      ^   ‿   ^       █   ')) + c.brightCyan('║'));
  console.log(c.brightCyan('      ║') + c.bold(c.brightGreen('   █    READY TO SHIP!    █   ')) + c.brightCyan('║'));
  console.log(c.brightCyan('      ║') + c.bold(c.brightGreen('   ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀   ')) + c.brightCyan('║'));
  console.log(c.brightCyan('      ╚══════════════════════════════╝'));
  console.log('');
  const statusWord = dryRun ? 'Dry-run verified cleanly (0 files modified)' : 'Installation complete';
  const mcpSummaryPart = mcpReport
    ? ` · ${c.white(`${mcpReport.configured + mcpReport.preserved} MCP config(s)`)}`
    : '';
  console.log(
    c.bold(c.brightGreen(`✓ ${statusWord}!`))
    + ` ${c.white(`${summary.skillsVerified} skill(s)`)} · `
    + `${c.white(`${summary.scriptsVerified} CLI scripts`)} · `
    + `${c.white(`${targetEntries.length} target root(s)`)}${mcpSummaryPart}`
  );
  console.log('');
  console.log(c.bold('Ready-to-use commands in your AI coding agent:'));
  console.log(`  ${c.brightCyan('/anti-ui-slop')}       ${c.dim('Web, SaaS & Brownfield Redesign core (v8.1.0)')}`);
  if (bundle === 'full') {
    console.log(`  ${c.brightCyan('/ui-url-cloner')}      ${c.dim('Clone exact 1:1 colors, structure & animations from any URL')}`);
    console.log(`  ${c.brightCyan('/ui-3d-spline')}       ${c.dim('Interactive 3D stages, Spline Viewer & subject-matched .glb')}`);
    console.log(`  ${c.brightCyan('/ui-qa-gate')}         ${c.dim('Clean-context browser QA, Zoom 200% A11y & SHA-256 receipt')}`);
    console.log(`  ${c.brightCyan('/ui-native-mobile')}   ${c.dim('Native Android (Compose/M3) & iOS / visionOS (SwiftUI)')}`);
    console.log(`  ${c.brightCyan('/ui-diagrams-slides')} ${c.dim('Editorial & Hand-Drawn (.excalidraw) SVG diagrams + 16:9 decks')}`);
  }
  const hasOllamaTarget = targetEntries.some((e) => e.isOllamaBridge) || ollamaStatus.detected;
  if (hasOllamaTarget) {
    console.log('');
    console.log(c.bold(c.brightYellow('Local Ollama / Open WebUI / Continue.dev Ready:')));
    console.log(`  ${c.dim('Load compact prompt:')} ${c.white(summary.ollamaPromptPath)}`);
  }
  if (targetEntries.some((e) => e.isAider)) {
    const aiderSkillPath = path.join(summary.coreDir, 'SKILL.md').replaceAll('\\', '/');
    console.log('');
    console.log(c.bold(c.cyan('Aider .aider.conf.yml snippet:')));
    console.log(`  ${c.dim(`read: ["${aiderSkillPath}"]`)}`);
  }
  console.log('');
  const selfTestPath = path.join(summary.coreDir, 'scripts', 'self-test-suite.mjs');
  console.log(c.dim(`Run offline self-test anytime: node "${selfTestPath}"`));
  console.log('');
}

async function promptChoice(rl, question, defaultVal) {
  const answer = (await rl.question(question)).trim();
  return answer || defaultVal;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const useColor = !opts.noColor;
  const c = makePalette(useColor);

  if (opts.help) {
    printHelp(c);
    return;
  }

  printBanner(c);

  const homeDir = os.homedir();
  const ollamaStatus = detectLocalOllama(homeDir);
  const clients = getClientCatalog(homeDir, ollamaStatus);
  printDetectedClients(clients, ollamaStatus, c);

  const interactive = !opts.yes && !opts.dir && process.stdin.isTTY && process.stdout.isTTY;
  let scope = opts.scope || (opts.targets.length > 0 ? 'exclusive' : 'general');
  let bundle = opts.bundle || 'full';
  let selectedClientIds = [...opts.targets];
  let configureMcp = !opts.noMcp;

  if (interactive) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    try {
      if (!opts.scope && !opts.targets.length) {
        console.log(c.bold('Step 1/3 — Installation Scope:'));
        console.log(`  ${c.cyan('1)')} ${c.bold('General')}   — Install for all detected / standard AI coding clients ${c.brightGreen('[Recommended]')}`);
        console.log(`  ${c.cyan('2)')} ${c.bold('Exclusive')} — Select one or more specific clients from the 15 supported`);
        const sAns = await promptChoice(rl, `\n${c.brightCyan('Choose scope [1-2] (default 1):')} `, '1');
        scope = sAns === '2' || /^e/i.test(sAns) ? 'exclusive' : 'general';
        console.log('');
      }

      if (scope === 'exclusive' && !selectedClientIds.length) {
        console.log(c.bold('Select target clients (comma-separated numbers or ids, e.g. 1,2,12 or claude,ollama):'));
        clients.forEach((cl, i) => {
          const rawMark = (cl.installed ? '[INSTALLED]' : '[not found]').padEnd(13, ' ');
          const mark = cl.installed ? c.brightGreen(rawMark) : c.dim(rawMark);
          const mcpHint = cl.mcpConfigCandidates?.length ? c.cyan('[MCP]') : '';
          console.log(`  ${c.cyan(`${String(i + 1).padStart(2, ' ')})`)} ${cl.name.padEnd(22, ' ')} ${mark} ${mcpHint}`);
        });
        const defaultIdx = clients
          .map((cl, i) => (cl.installed ? String(i + 1) : null))
          .filter(Boolean)
          .join(',') || '1';
        const pick = await promptChoice(rl, `\n${c.brightCyan(`Clients [1-${clients.length}] (default ${defaultIdx}):`)} `, defaultIdx);
        for (const tok of pick.split(',').map((s) => s.trim()).filter(Boolean)) {
          const n = Number.parseInt(tok, 10);
          if (Number.isInteger(n) && n >= 1 && n <= clients.length) {
            selectedClientIds.push(clients[n - 1].id);
          } else {
            const norm = normalizeTargetId(tok);
            const byId = clients.find((cl) => cl.id === norm);
            if (byId) selectedClientIds.push(byId.id);
          }
        }
        if (!selectedClientIds.length) {
          throw new Error('No valid clients selected. Aborting.');
        }
        console.log('');
      }

      if (!opts.bundle) {
        console.log(c.bold('Step 2/3 — Package Bundle:'));
        console.log(
          `  ${c.cyan('1)')} ${c.bold('Full Studio Suite')} ${c.brightGreen('[Strongly Recommended]')} — Core + 5 modular skills + 8 CLI scripts + OLLAMA_SYSTEM_PROMPT.md + auto Playwright MCP`
        );
        console.log(
          `  ${c.cyan('2)')} ${c.bold('Core Only')} — Lightweight Web/SaaS/Redesign skill + core CLI scripts + OLLAMA_SYSTEM_PROMPT.md`
        );
        const bAns = await promptChoice(rl, `\n${c.brightCyan('Choose bundle [1-2] (default 1):')} `, '1');
        bundle = bAns === '2' || /^c/i.test(bAns) ? 'core' : 'full';
        console.log('');
      }

      if (bundle === 'full' && !opts.noMcp) {
        console.log(c.bold('Step 3/3 — Playwright MCP Auto-Configuration:'));
        console.log(
          `  ${c.dim('Safely merges')} ${c.white('"playwright": { "command": "npx", "args": ["-y", "@playwright/mcp@latest"] }')}`
        );
        console.log(
          `  ${c.dim('into compatible client JSON configs (preserving existing MCP servers; pass --no-mcp to skip).')}`
        );
        const mAns = await promptChoice(rl, `\n${c.brightCyan('Auto-configure @playwright/mcp for compatible clients? [Y/n] (default Y):')} `, 'Y');
        configureMcp = !/^n/i.test(mAns);
        console.log('');
      }
    } finally {
      rl.close();
    }
  }

  configureMcp = bundle === 'full' && configureMcp && !opts.noMcp;

  // Resolve final deduplicated target skill root directories and targeted client objects
  const targetEntries = [];
  const selectedClients = [];
  const addClient = (cl) => {
    if (!selectedClients.some((item) => item.id === cl.id)) {
      selectedClients.push(cl);
    }
  };
  const addRoot = (dir, flags = {}) => {
    const full = path.resolve(dir);
    const existing = targetEntries.find((e) => normalizePath(e.dir) === normalizePath(full));
    if (existing) {
      existing.isOllamaBridge = existing.isOllamaBridge || Boolean(flags.isOllamaBridge);
      existing.isAider = existing.isAider || Boolean(flags.isAider);
    } else {
      targetEntries.push({
        dir: full,
        isOllamaBridge: Boolean(flags.isOllamaBridge),
        isAider: Boolean(flags.isAider),
      });
    }
  };

  if (opts.dir) {
    addRoot(opts.dir);
  } else if (scope === 'exclusive') {
    const validIds = new Set(clients.map((cl) => cl.id));
    for (const id of selectedClientIds) {
      if (!validIds.has(id)) {
        throw new Error(`Unknown client "${id}". Valid targets: ${[...validIds, 'ollama'].join(', ')}`);
      }
      const cl = clients.find((item) => item.id === id);
      addClient(cl);
      for (const d of cl.skillDirs) {
        addRoot(d, { isOllamaBridge: cl.isOllamaBridge, isAider: cl.isAider });
      }
    }
    if (!targetEntries.length) {
      throw new Error('Exclusive scope requires at least one client via --target or interactive selection.');
    }
  } else {
    const detected = clients.filter((cl) => cl.installed);
    if (detected.length > 0) {
      for (const cl of detected) {
        addClient(cl);
        for (const d of cl.skillDirs) {
          addRoot(d, { isOllamaBridge: cl.isOllamaBridge, isAider: cl.isAider });
        }
      }
    } else {
      console.log(c.yellow('No existing AI client folders detected — defaulting to ~/.claude/skills and ~/.gemini/config/skills.'));
      const defaultClaude = clients.find((cl) => cl.id === 'claude');
      const defaultAntigravity = clients.find((cl) => cl.id === 'antigravity');
      if (defaultClaude) addClient(defaultClaude);
      if (defaultAntigravity) addClient(defaultAntigravity);
      addRoot(path.join(homeDir, '.claude', 'skills'));
      addRoot(path.join(homeDir, '.gemini', 'config', 'skills'));
    }
  }

  const mcpModeLabel = bundle !== 'full'
    ? c.dim('skipped (core bundle)')
    : (configureMcp ? c.brightGreen('auto (@playwright/mcp)') : c.yellow('disabled (--no-mcp)'));

  console.log(
    `${c.bold('Configuration:')} `
    + `scope=${c.cyan(opts.dir ? 'custom-dir' : scope)} | `
    + `bundle=${c.brightGreen(bundle)} | `
    + `mcp=${mcpModeLabel} | `
    + `mode=${opts.dryRun ? c.yellow('DRY-RUN') : c.brightGreen('INSTALL')} | `
    + `version=${c.dim(VERSION)}`
  );
  console.log('');

  for (const entry of targetEntries) {
    installToRoot(entry, bundle, opts.dryRun, c);
  }

  // Auto-configure @playwright/mcp@latest for Full Studio Suite when enabled
  let mcpReport = null;
  if (configureMcp) {
    const mcpTargets = [];
    if (opts.dir) {
      mcpTargets.push({
        clientName: 'Custom Directory (portable MCP)',
        configPath: path.join(opts.dir, 'mcp_config.json'),
      });
    } else {
      for (const cl of selectedClients) {
        for (const configPath of resolveClientMcpPaths(cl)) {
          mcpTargets.push({ clientName: cl.name, configPath });
        }
      }
    }
    if (mcpTargets.length > 0) {
      mcpReport = configurePlaywrightMcp(mcpTargets, opts.dryRun, c);
    } else {
      console.log('');
      console.log(c.bold('Playwright MCP Auto-Configuration:'));
      console.log(`  ${c.dim('[INFO] No MCP-compatible JSON clients among selected targets (skipped cleanly).')}`);
    }
  }

  const summary = runHealthCheck(targetEntries[0].dir, bundle, opts.dryRun, c);
  printHappyCelebration(summary, bundle, opts.dryRun, targetEntries, ollamaStatus, mcpReport, c);
}

main().catch((err) => {
  console.error(`\nError: ${err?.message || err}`);
  process.exit(1);
});
