#!/usr/bin/env node
// Counts finish defects and contract drift in changed front-end files, so the finish gate is
// measured rather than felt. Source checks only: no network, no dependencies, no rendering.
//
// Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite", backwards-compatible with UIZZE v1.4.0).
// Context-aware static finish gate: zero network, zero dependencies, zero rendering.
// Usage:
//   node count-finish.mjs [--json] [--strict] [--fail-on error|warning|never]
//     [--radius 0,2,4,8] [--max-accents 1] [--allow-gradients] [--allow-glass]
//     [--allow-pills] [--allow-telemetry-data] [--require-scrollbar] [--strict-csp]
//     [--strict-hues] [--manifest path/to/manifest.json] <file-or-dir ...>

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_FILE_BYTES = 1024 * 1024;
const FRONTEND_FILE = /\.(?:css|scss|sass|html|jsx|tsx|js|ts|mjs|vue|svelte|astro|kt|kts|swift)$/i;
const NATIVE_MOBILE_FILE = /\.(?:kt|kts|swift)$/i;
const NATIVE_PILL_CUE = /\b(?:import\s+androidx\.compose|import\s+SwiftUI|CircleShape|Capsule\s*\(|FilterChip|NavigationBar|MaterialTheme)\b/;
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', '.nuxt', 'dist', 'build', 'coverage', '.turbo', '.cache']);

const TAILWIND_RADIUS = { none: 0, sm: 2, '': 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, full: 9999 };
const GREY_FAMILIES = new Set(['gray', 'slate', 'zinc', 'neutral', 'stone']);
const NEUTRALS = new Set(['white', 'black', 'transparent', 'current', 'inherit', ...GREY_FAMILIES]);
const SEMANTIC_TAILWIND_HUES = new Set(['red', 'rose', 'green', 'emerald', 'amber', 'yellow']);

// Map Tailwind color names and 12-sector HSV buckets into one unified hue taxonomy
// so "#3b82f6" and "bg-blue-500" count as ONE blue accent rather than two.
const SECTOR_NAMES = ['red', 'orange', 'yellow', 'lime', 'green', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'purple', 'pink'];
const TAILWIND_TO_SECTOR = {
  red: 'red', rose: 'red',
  orange: 'orange',
  amber: 'yellow', yellow: 'yellow',
  lime: 'lime',
  green: 'green', emerald: 'green',
  teal: 'teal',
  cyan: 'cyan',
  sky: 'sky',
  blue: 'blue',
  indigo: 'indigo',
  violet: 'purple', purple: 'purple', fuchsia: 'purple',
  pink: 'pink',
};
const SEMANTIC_SECTORS = new Set(['red', 'yellow', 'green']);

const INTENTS = [
  ['start', /^(?:get started|start(?: now| free)?|begin|let'?s go|try (?:it|now|free))$/],
  ['signup', /^(?:sign up|signup|create (?:an )?account|register|join(?: now| free)?)$/],
  ['login', /^(?:log ?in|sign ?in)$/],
  ['buy', /^(?:buy(?: now)?|purchase|checkout|check out|order now|pay(?: now)?)$/],
  ['more', /^(?:learn more|read more|see more|discover(?: more)?|find out more|explore)$/],
  ['next', /^(?:continue|next|proceed|go on)$/],
  ['save', /^(?:save|save changes|apply|update)$/],
  ['cancel', /^(?:cancel|dismiss|close|never mind)$/],
];

function location(content, index) {
  const before = content.slice(0, Math.max(0, index));
  const lines = before.split('\n');
  return { line: lines.length, column: lines.at(-1).length + 1 };
}

function finding(file, content, index, rule, severity, message) {
  return { file, ...location(content, index), rule, severity, message };
}

function statesEvidence(evidence) {
  const states = Array.isArray(evidence?.states) ? evidence.states : [];
  return new Set(states.map(state => String(state).toLowerCase()));
}

export function checkInertControls(file, content) {
  const patterns = [
    { regex: /href\s*=\s*["']#["']/g, severity: 'error', message: 'Placeholder href="#" leaves this control without a destination.' },
    { regex: /(?:onClick|onSubmit)\s*=\s*\{\s*(?:undefined|null|\(\s*\)\s*=>\s*(?:\{\s*\}|undefined|null))\s*\}/g, severity: 'error', message: 'This interaction handler is empty or undefined.' },
    { regex: /<(?:button|a)\b[^>]*>[^<]*(?:TODO|coming soon|not implemented)[^<]*<\//gi, severity: 'error', message: 'This visible control is explicitly marked unfinished.' },
  ];
  const findings = patterns.flatMap(({ regex, severity, message }) =>
    [...content.matchAll(regex)].map(match => finding(file, content, match.index, 'inert-control', severity, message))
  );
  if (/\.(?:jsx|tsx)$/i.test(file)) {
    for (const match of content.matchAll(/<button\b([^>]*)>/g)) {
      const attrs = match[1];
      if (!/\b(?:onClick|onPointerDown|onMouseDown|disabled|form)\b|\btype\s*=\s*["'](?:submit|reset)["']|\{\s*\.\.\./.test(attrs)) {
        findings.push(finding(file, content, match.index, 'inert-control', 'warning', 'JSX <button> has no onClick, submit/reset type, disabled flag, or spread props; verify it is not an inert control.'));
      }
    }
  }
  return findings;
}

export function checkHardcodedColors(file, content) {
  const patterns = [
    /(?:color|backgroundColor|borderColor)\s*:\s*["'`]\s*(?:#[0-9a-f]{3,8}|rgba?\(|hsla?\()/gi,
    /\b(?:bg|text|border)-(?:white|black|(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))\b/g,
  ];
  if (/\.(?:css|scss|sass)$/i.test(file)) {
    patterns.push(/\b(?:color|background|background-color|border-color)\s*:\s*(?:#[0-9a-f]{3,8}|rgba?\(|hsla?\()/gi);
  }
  const matches = patterns.flatMap(regex => [...content.matchAll(regex)]);
  if (!matches.length) return [];
  const samples = [...new Set(matches.map(match => match[0]))].slice(0, 4).join(', ');
  return [finding(file, content, matches[0].index, 'raw-color-values', 'info', `${matches.length} raw colour value(s) such as ${samples}; the contract says which are tokens.`)];
}

export function checkMissingStates(file, content, evidence = {}) {
  const dataDriven = /\b(?:fetch\s*\(|useQuery\s*\(|useSWR\s*\(|useLoaderData\s*\(|axios\.(?:get|post)\s*\()/m;
  if (!dataDriven.test(content) || !/<\w|return\s*\(/m.test(content)) return [];
  const lower = content.toLowerCase();
  const covered = statesEvidence(evidence);
  const missing = [
    ['loading', /\b(?:loading|pending|skeleton|isloading|ispending)\b/],
    ['empty', /\b(?:empty|no results|no items|no records|nothing found|length\s*===?\s*0)\b/],
    ['error', /\b(?:error|failed|failure|iserror|catch\s*\()/],
  ].filter(([name, marker]) => !covered.has(name) && !marker.test(lower)).map(([name]) => name);
  if (!missing.length) return [];
  return [finding(file, content, content.search(dataDriven), 'missing-ui-states', 'warning', `Data-driven UI has no visible ${missing.join(', ')} state marker.`)];
}

export function checkGenericDashboard(file, content) {
  const lower = content.toLowerCase();
  const cues = [
    /\bdashboard\b/,
    /\b(?:grid-cols-[34]|repeat\s*\(\s*[34]\s*,)/,
    /\b(?:card|stat-card|metric-card)\b/,
    /\b(?:total revenue|active users|conversion rate|overview)\b/,
  ];
  if (cues.filter(cue => cue.test(lower)).length < 3) return [];
  return [finding(
    file,
    content,
    lower.search(/dashboard|grid-cols-[34]|stat-card|metric-card|total revenue|active users|conversion rate|overview/),
    'generic-dashboard-cues',
    'warning',
    'This screen combines several generic dashboard cues. Verify its hierarchy and metrics are specific to the product task.'
  )];
}

export function checkEmojiInChrome(file, content) {
  const regex = /<(?:button|a|h[1-3]|nav|summary|label)\b[^>]*>[^<]*?\p{Extended_Pictographic}/gu;
  return [...content.matchAll(regex)].map(match =>
    finding(file, content, match.index, 'emoji-in-chrome', 'warning', 'Emoji used as iconography in a control or heading; use the product icon set.')
  );
}

export function checkDecoration(file, content, { allowGradients = false, allowGlass = false } = {}) {
  const findings = [];
  if (!allowGradients) {
    for (const match of content.matchAll(/\b(?:from|via|to)-(?:indigo|violet|purple|fuchsia)-\d{2,3}\b|linear-gradient\([^)]*(?:#(?:4f46e5|6366f1|7c3aed|8b5cf6|a855f7|c084fc)|indigo|violet|purple)[^)]*\)/gi)) {
      findings.push(finding(file, content, match.index, 'default-gradient', 'warning', 'Purple/indigo gradient is the model default, not a brand choice.'));
    }
    for (const match of content.matchAll(/\bbg-gradient-to-\w+\b|(?:linear|radial|conic)-gradient\(/g)) {
      findings.push(finding(file, content, match.index, 'gradient', 'info', 'Gradient; keep only with a brand reason recorded in the contract.'));
    }
  }
  if (!allowGlass) {
    for (const match of content.matchAll(/\bbackdrop-blur(?:-\w+)?\b|backdrop-filter\s*:/g)) {
      findings.push(finding(file, content, match.index, 'glass', 'info', 'Glass/blur decoration; one deliberate surface at most.'));
    }
  }
  for (const match of content.matchAll(/\bSparkles?\b|✨|\bconfetti\b/gi)) {
    findings.push(finding(file, content, match.index, 'sparkle', 'warning', 'Sparkle or confetti decoration is a model default.'));
  }
  return findings;
}

export function checkSlopTypography(file, content) {
  const findings = [];
  for (const match of content.matchAll(/\bbg-clip-text\b[^"'\n]*\btext-transparent\b|\btext-transparent\b[^"'\n]*\bbg-clip-text\b|-webkit-background-clip\s*:\s*text/gi)) {
    findings.push(finding(file, content, match.index, 'slop-typography', 'warning', 'Gradient clipped text is a generic AI trope; use flat hierarchy from the product type ramp.'));
  }
  for (const match of content.matchAll(/\buppercase\b[^"'\n]{0,60}\btracking-(?:widest|wider|\[0\.[1-9]\d*em\])|\btracking-(?:widest|wider|\[0\.[1-9]\d*em\])[^"'\n]{0,60}\buppercase\b/g)) {
    findings.push(finding(file, content, match.index, 'slop-typography', 'info', 'Uppercase wide-tracked micro-label; prefer sentence case unless required by an existing brand token.'));
  }
  for (const match of content.matchAll(/<h[1-3]\b[^>]*>[^<]*<span\b[^>]*\bfont-serif\b/gi)) {
    findings.push(finding(file, content, match.index, 'slop-typography', 'warning', 'Injected serif span inside a heading; keep emphasis within the same typeface family unless contracted.'));
  }
  return findings;
}

export function checkSlopCopy(file, content) {
  const findings = [];
  for (const match of content.matchAll(/<(?:button|a|h[1-3]|label)\b[^>]*>([^<{]*!+[^<{]*)<\//gi)) {
    const text = match[1].trim();
    if (text && !/^!/.test(text)) {
      findings.push(finding(file, content, match.index, 'slop-copy', 'warning', `Exclamation mark in interface text ("${text.slice(0, 40)}"); keep UI copy calm and direct.`));
    }
  }
  for (const match of content.matchAll(/<(?:h[1-3]|p|span|div|button|a)\b[^>]*>([^<{]*\b(?:supercharge|revolutionize|game-changing|unlock the power|seamless experience|next-generation ai|welcome back,\s*[a-z]+)[^<{]*)(?:<\/|<)/gi)) {
    findings.push(finding(file, content, match.index, 'slop-copy', 'warning', `Generic AI hype/greeting copy ("${match[1].trim().slice(0, 45)}"); name the real product object or context.`));
  }
  for (const match of content.matchAll(/\b(?:lorem ipsum|acme corp|john doe|jane doe|123,456|\[tbd\]|\[placeholder\])\b/gi)) {
    findings.push(finding(file, content, match.index, 'placeholder-data', 'warning', `Placeholder text "${match[0]}" found; use realistic domain data or clearly labeled fixtures.`));
  }
  return findings;
}

export function checkSlopMotion(file, content) {
  const findings = [];
  for (const match of content.matchAll(/\btransition-all\b/g)) {
    findings.push(finding(file, content, match.index, 'slop-motion', 'warning', 'transition-all animates layout properties; transition explicit properties (transition-colors, transition-opacity, transition-transform).'));
  }
  for (const match of content.matchAll(/\banimate-(?:bounce|ping)\b/g)) {
    findings.push(finding(file, content, match.index, 'slop-motion', 'warning', `${match[0]} looping animation is decorative unless tied to a genuinely live indicator.`));
  }
  for (const match of content.matchAll(/\bhover:scale-(?:105|110|125)\b/g)) {
    findings.push(finding(file, content, match.index, 'slop-motion', 'info', `${match[0]} card zoom hover reads as template polish; prefer subtle color/surface state feedback.`));
  }
  return findings;
}

export function checkA11ySmoke(file, content) {
  if (!/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return [];
  const findings = [];
  for (const match of content.matchAll(/\boutline-(?:none|0)\b/g)) {
    const lineStart = content.lastIndexOf('\n', match.index) + 1;
    const lineEnd = content.indexOf('\n', match.index);
    const lineText = content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
    if (!/\bfocus(?:-visible)?:(?:ring|outline|border)\b/.test(lineText)) {
      findings.push(finding(file, content, match.index, 'a11y-smoke', 'warning', 'Focus outline removed without a visible focus-visible ring/outline replacement on the same element.'));
    }
  }
  for (const match of content.matchAll(/<(?:div|span)\b([^>]*)\bonClick\s*=/g)) {
    const attrs = match[1];
    if (!/\brole\s*=/.test(attrs) && !/\bonKeyDown\s*=/.test(attrs)) {
      findings.push(finding(file, content, match.index, 'a11y-smoke', 'warning', 'Clickable <div>/<span> lacks semantic button/link element or keyboard/role support.'));
    }
  }
  for (const match of content.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt\s*=/.test(match[1])) {
      findings.push(finding(file, content, match.index, 'a11y-smoke', 'warning', '<img> is missing an alt attribute (use descriptive text or alt="" for pure decoration).'));
    }
  }
  return findings;
}

export function checkOffGridSpacing(file, content) {
  const findings = [];
  const regex = /\b(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-[xy])-\[(\d+)px\]/g;
  for (const match of content.matchAll(regex)) {
    const px = Number(match[1]);
    if (px > 2 && px % 4 !== 0) {
      findings.push(finding(file, content, match.index, 'off-grid-spacing', 'info', `Arbitrary spacing "${match[0]}" is off the 4px rhythm scale.`));
    }
  }
  return findings;
}

const CIRCULAR_WHITELIST = /\b(?:avatar|profile-?pic|user-?photo|status-?dot|indicator-?dot|spinner|loader-?ring|radio|switch-?thumb|toggle-?thumb|knob|cursor-?dot|dot|bullet)\b/i;
const PILL_CONTROL_CUE = /<(?:button|a|Button|Link)\b|\brole\s*=\s*["'](?:button|tab)["']|\b(?:btn|button|tab|badge|chip|tag|pill|cta|nav-?link|filter|selector)\b/i;

function maskPreservingLines(content, regex) {
  return content.replace(regex, (m) => m.replace(/[^\n]/g, ' '));
}

function maskNonMarkup(content) {
  let out = maskPreservingLines(content, /<script\b[^>]*>[\s\S]*?<\/script>/gi);
  out = maskPreservingLines(out, /<style\b[^>]*>[\s\S]*?<\/style>/gi);
  out = maskPreservingLines(out, /<!--[\s\S]*?-->/g);
  out = maskPreservingLines(out, /\{\/\*[\s\S]*?\*\/\}/g);
  return out;
}

function isInsideStyleBlock(content, index) {
  const before = content.slice(0, index);
  const lastOpen = before.search(/<style\b[^>]*>(?![\s\S]*<style\b)/i);
  if (lastOpen === -1) return false;
  const lastClose = before.search(/<\/style>(?![\s\S]*<\/style>)/i);
  return lastOpen > lastClose;
}

function extractElementOrRuleContext(file, content, index) {
  const isCss = /\.(?:css|scss|sass)$/i.test(file) || isInsideStyleBlock(content, index);
  if (isCss) {
    const prevClose = content.lastIndexOf('}', index);
    const prevStyle = content.toLowerCase().lastIndexOf('<style', index);
    const start = Math.max(prevClose === -1 ? 0 : prevClose + 1, prevStyle === -1 ? 0 : prevStyle);
    const nextClose = content.indexOf('}', index);
    return content.slice(start, nextClose === -1 ? content.length : nextClose + 1);
  }
  // Walk backwards across JSX {...} expressions to find the true opening tag <TagName
  let braceDepth = 0;
  let openTag = -1;
  const floor = Math.max(0, index - 600);
  for (let i = index; i >= floor; i -= 1) {
    const ch = content[i];
    if (ch === '}') braceDepth += 1;
    else if (ch === '{') braceDepth = Math.max(0, braceDepth - 1);
    else if (ch === '<' && braceDepth === 0 && /[A-Za-z]/.test(content[i + 1] || '')) {
      openTag = i;
      break;
    }
  }
  let closeTag = -1;
  braceDepth = 0;
  const ceil = Math.min(content.length, index + 600);
  for (let i = index; i < ceil; i += 1) {
    const ch = content[i];
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    else if (ch === '>' && braceDepth === 0) {
      closeTag = i;
      break;
    }
  }
  if (openTag !== -1 && closeTag !== -1) {
    return content.slice(openTag, closeTag + 1);
  }
  const lineStart = content.lastIndexOf('\n', index) + 1;
  const lineEnd = content.indexOf('\n', index);
  return content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
}

function isWhitelistedCircularNonControl(ctx) {
  const isTinyDot = /\b(?:w-[1-4](?:\.5)?|size-[1-4](?:\.5)?)\b/.test(ctx) && /\b(?:h-[1-4](?:\.5)?|size-[1-4](?:\.5)?)\b/.test(ctx);
  return (CIRCULAR_WHITELIST.test(ctx) || isTinyDot) && !PILL_CONTROL_CUE.test(ctx);
}

export function isNativePillFile(file, content = '') {
  return NATIVE_MOBILE_FILE.test(file) || NATIVE_PILL_CUE.test(content);
}

export function checkPillGeometry(file, content, { allowPills = false } = {}) {
  if (allowPills || isNativePillFile(file, content)) return [];
  const findings = [];
  const regex = /\brounded(?:-(?:t|b|l|r|tl|tr|bl|br|s|e|ss|se|es|ee))?-(?:full|\[(?:999\d*px|99\d*(?:rem|em)|100vmax)\])|border-radius\s*:\s*(?:999\d*px|99\d*(?:rem|em)|100vmax)\b|\bborderRadius\s*:\s*(?:["'`](?:999\d*px|99\d*(?:rem|em)|100vmax)["'`]|999\d*\b)/gi;
  for (const match of content.matchAll(regex)) {
    const ctx = extractElementOrRuleContext(file, content, match.index);
    if (isWhitelistedCircularNonControl(ctx)) continue;
    const severity = PILL_CONTROL_CUE.test(ctx) ? 'error' : 'warning';
    findings.push(finding(
      file,
      content,
      match.index,
      'pill-geometry',
      severity,
      `Pill geometry "${match[0]}" is banned on architectural defaults; use crisp corners (0-8px) + 1px borders, or pass --allow-pills for Native M3/iOS, playful brands, or explicit opt-in.`
    ));
  }
  return findings;
}

const TELEMETRY_DOMAIN_CUE = /\b(?:aviation|avionics|flight|airspace|maritime|vessel|nautical|knots|logistics|shipment|waybill|freight|patient|vitals|heart[-_\s]?rate|spo2|bpm|ecg|clinical|lidar|slam|robotics|drone|waypoint|autopilot|scoreboard|inning|match[-_\s]?live|lap[-_\s]?time|telemetry)\b/i;

export function checkAiMicrocopyFiller(file, content, { allowTelemetryData = false } = {}) {
  if (!/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return [];
  const findings = [];
  const masked = maskNonMarkup(content);
  const isTelemetryDomain = allowTelemetryData || TELEMETRY_DOMAIN_CUE.test(file) || TELEMETRY_DOMAIN_CUE.test(content);
  const textNodeRegex = />([^<>{}]+)</g;
  const textChecks = [
    {
      // Always flag obvious fake placeholder serials (ID-0000, SYS-01, REF-000, etc.);
      // allow genuine domain IDs (e.g. flight/waybill/unit codes) in telemetry contexts.
      regex: isTelemetryDomain
        ? /\b(?:ID|REF|SYS|VER|BLD|SN)-0{2,5}\b|\b(?:LDN|NYC|TYO)-1736\b/g
        : /\b(?:ID|REF|SYS|NODE|SEC|UNIT|MOD|PRJ|ARC|VER|BLD|SN|LDN|NYC|TYO|BER|PAR|MIL)-\d{2,5}\b/g,
      message: (m) => `Invented AI serial code in UI copy ("${m.trim().slice(0, 45)}"); remove decorative filler codes.`,
    },
    {
      regex: /(?:^|[\s\u00A0])\/\/\s*[A-Za-z0-9À-ÿ]/g,
      message: (m, text) => `Decorative "//" AI prefix/separator in UI copy ("${text.trim().replace(/\s+/g, ' ').slice(0, 45)}"); write clean editorial copy without decorative slashes.`,
    },
    {
      skip: isTelemetryDomain,
      regex: /\d{1,3}\.\d{3,6}\s*°\s*[NS]\s*[,·/\s]+\s*\d{1,3}\.\d{3,6}\s*°\s*[EW]/g,
      message: (m) => `Decorative GPS coordinate filler ("${m.trim()}"); delete unless in a genuine navigation/telemetry domain (--allow-telemetry-data).`,
    },
    {
      skip: isTelemetryDomain,
      regex: /[A-Za-zÀ-ÿ]{3,}\s*[·•]\s*[A-Za-zÀ-ÿ]{3,}\s*[·•]\s*[A-Za-zÀ-ÿ0-9.]{2,}/g,
      filter: (m) => /\b(?:live|online|active|attivo|stato|status|ready|sync|sistema|accesso|system|v\d[\d.]*)\b/i.test(m),
      message: (m) => `AI telemetry middot chain ("${m.trim()}"); remove artificial status-filler strings.`,
    },
    {
      regex: /\b(?:ANTEPRIMA\s+LIVE|LIVE\s+PREVIEW|DEMO\s+LIVE|PREVIEW\s+MODE)\b/gi,
      message: (m) => `Redundant preview badge ("${m.trim().slice(0, 45)}"); delete unnecessary AI badges.`,
    },
    {
      skip: isTelemetryDomain,
      regex: /\b(?:VISITORS|VISITE|UPTIME|LATENCY|LATENZA)\s*[:=]\s*\d[\d,.\s]*(?:%|ms)?\b/gi,
      message: (m) => `Fake telemetry/footer counter ("${m.trim().slice(0, 45)}"); remove decorative metrics (or pass --allow-telemetry-data for real telemetry apps).`,
    },
  ];
  for (const nodeMatch of masked.matchAll(textNodeRegex)) {
    const rawText = nodeMatch[1];
    if (!rawText || !rawText.trim()) continue;
    const nodeOffset = nodeMatch.index + 1;
    for (const check of textChecks) {
      if (check.skip) continue;
      for (const hit of rawText.matchAll(check.regex)) {
        if (check.filter && !check.filter(hit[0])) continue;
        findings.push(finding(
          file,
          content,
          nodeOffset + hit.index,
          'ai-microcopy-filler',
          'error',
          check.message(hit[0], rawText)
        ));
      }
    }
  }
  return findings;
}

export function checkVisibleDebugPanels(file, content) {
  if (!/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return [];
  const findings = [];
  const masked = maskNonMarkup(content);
  const textPattern = /\b(?:debug\s+(?:state|panel|mode|controls|bar|toolbar)|(?:pannello|modalit[àa]|barra|controlli)\s+(?:di\s+)?debug|state\s+switcher|switch\s+state|selettore\s+(?:di\s+)?stat[oi]|cambia\s+stato|preview\s+state|demo\s+states?|(?:simulate|simula|force|forza|trigger|toggle|test)\s+(?:an?\s+)?(?:error|errore|loading|caricamento|empty|vuoto)(?:\s+state)?|(?:loading|caricamento)\s*[|/·]\s*(?:empty|vuoto)\s*[|/·]\s*(?:error|errore))\b/gi;
  const textNodeRegex = />([^<>{}]+)</g;
  for (const nodeMatch of masked.matchAll(textNodeRegex)) {
    const rawText = nodeMatch[1];
    if (!rawText || !rawText.trim()) continue;
    for (const hit of rawText.matchAll(textPattern)) {
      findings.push(finding(
        file,
        content,
        nodeMatch.index + 1 + hit.index,
        'visible-debug-panel',
        'error',
        `Visible debug/state-switcher UI ("${hit[0].trim()}") detected; technical states must stay invisible in production UI and be tested behind the scenes.`
      ));
    }
  }
  const attrPattern = /\b(?:data-(?:debug-panel|state-switcher)|class(?:Name)?\s*=\s*["'][^"']*\b(?:debug-panel|state-switcher|debug-toolbar)\b[^"']*["'])/gi;
  for (const match of masked.matchAll(attrPattern)) {
    findings.push(finding(
      file,
      content,
      match.index,
      'visible-debug-panel',
      'error',
      `Visible debug/state-switcher container (${match[0].slice(0, 45)}) detected; remove debug panels from production UI.`
    ));
  }
  return findings;
}

export function checkCustomScrollbar(contentsByFile, { requireScrollbar = false } = {}) {
  const entries = [...contentsByFile.entries()];
  const hasWebFiles = entries.some(([file]) => !NATIVE_MOBILE_FILE.test(file));
  if (!hasWebFiles) return [];
  const hasStyleSurface = requireScrollbar || entries.some(([file, content]) =>
    /\.(?:css|scss|sass)$/i.test(file)
    || (/\.(?:html|astro|vue|svelte)$/i.test(file) && /<style\b|<!doctype\s+html|<html\b|<body\b/i.test(content))
  );
  if (!hasStyleSurface) return [];
  const hasWebkit = entries.some(([, content]) => /::-webkit-scrollbar\b/i.test(content));
  const hasStandard = entries.some(([, content]) => /\bscrollbar-color\s*:/i.test(content));
  const findings = [];
  if (!hasWebkit && !hasStandard) {
    return [{
      file: '(all)', line: 0, column: 0, rule: 'missing-custom-scrollbar',
      severity: requireScrollbar ? 'error' : 'warning',
      message: 'No custom CSS scrollbar found; style 10px-12px (11px) ::-webkit-scrollbar + @supports not selector(::-webkit-scrollbar) { :root { scrollbar-width: thin; scrollbar-color: ... } }.',
    }];
  }
  if (!hasWebkit || !hasStandard) {
    const missing = !hasWebkit ? '::-webkit-scrollbar (10px-12px)' : '@supports not selector(::-webkit-scrollbar) { :root { scrollbar-width: thin; scrollbar-color: ... } }';
    findings.push({
      file: '(all)', line: 0, column: 0, rule: 'partial-custom-scrollbar',
      severity: requireScrollbar ? 'warning' : 'info',
      message: `Custom scrollbar is missing ${missing} for cross-browser parity (WebKit 11px + Firefox thin).`,
    });
  }
  for (const [file, content] of entries) {
    for (const m of content.matchAll(/::-webkit-scrollbar\s*\{[^}]*\bwidth\s*:\s*(\d+)px/gi)) {
      const px = Number(m[1]);
      if (px > 0 && px < 10) {
        findings.push(finding(
          file,
          content,
          m.index,
          'scrollbar-too-narrow',
          'warning',
          `Custom scrollbar width (${px}px) is below the 10px-12px motor-accessibility range; use width: 11px; height: 11px; with >= 3:1 thumb contrast.`
        ));
      }
    }
    for (const m of content.matchAll(/\bscrollbar-width\s*:\s*auto\b(?=[^}]*\bscrollbar-color\s*:)/gi)) {
      findings.push(finding(
        file,
        content,
        m.index,
        'scrollbar-firefox-auto',
        'warning',
        'Use scrollbar-width: thin (inside @supports not selector(::-webkit-scrollbar)) instead of scrollbar-width: auto so Firefox stays visually aligned with the 11px WebKit scrollbar.'
      ));
    }
  }
  return findings;
}

export function checkStrictCsp(file, content, { strictCsp = false } = {}) {
  if (!strictCsp) return [];
  const findings = [];
  const externalPatterns = [
    { regex: /<script\b[^>]*\bsrc\s*=\s*["']https?:\/\/[^"']+["']/gi, message: 'External CDN <script> violates --strict-csp / Offline-First mode; bundle locally.' },
    { regex: /<spline-viewer\b/gi, message: 'Remote <spline-viewer> CDN embed violates --strict-csp / Offline-First mode; use local self-hosted .glb + Three.js RoomEnvironment.' },
    { regex: /@import\s+url\(\s*["']?https?:\/\/[^)"']+["']?\s*\)|<link\b[^>]*\bhref\s*=\s*["']https?:\/\/fonts\.googleapis\.com[^"']*["']/gi, message: 'External remote font stylesheet violates --strict-csp; self-host fonts locally.' },
  ];
  for (const { regex, message } of externalPatterns) {
    for (const match of content.matchAll(regex)) {
      findings.push(finding(file, content, match.index, 'strict-csp-external', 'error', message));
    }
  }
  return findings;
}

function maskCommentsPreservingLines(content, file = '') {
  let out = maskPreservingLines(content, /\/\*[\s\S]*?\*\//g);
  out = maskPreservingLines(out, /<!--[\s\S]*?-->/g);
  out = maskPreservingLines(out, /\{\/\*[\s\S]*?\*\/\}/g);
  const maskLineCommentsOutsideQuotes = (src) => {
    const chars = [...src];
    let quote = null;
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      if (ch === '\n') {
        if (quote === '"' || quote === "'") quote = null;
        continue;
      }
      if (quote) {
        if (ch === '\\' && i + 1 < chars.length) { i += 1; continue; }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
        continue;
      }
      if (ch === '/' && chars[i + 1] === '/') {
        while (i < chars.length && chars[i] !== '\n') {
          chars[i] = ' ';
          i += 1;
        }
      }
    }
    return chars.join('');
  };
  if (/\.html?$/i.test(file)) {
    out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) => maskLineCommentsOutsideQuotes(block));
  } else {
    out = maskLineCommentsOutsideQuotes(out);
  }
  return out;
}

function extractOpeningTagAttrs(code, openTagIndex, tagNameLen) {
  let quote = null;
  let braceDepth = 0;
  const start = openTagIndex + 1 + tagNameLen;
  const ceil = Math.min(code.length, openTagIndex + 2000);
  for (let i = start; i < ceil; i += 1) {
    const ch = code[i];
    if (quote) {
      if (ch === '\\' && i + 1 < ceil) { i += 1; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '{') { braceDepth += 1; continue; }
    if (ch === '}') { braceDepth = Math.max(0, braceDepth - 1); continue; }
    if (ch === '>' && braceDepth === 0) {
      return { attrs: code.slice(start, i), endIndex: i };
    }
  }
  return null;
}

export function isValidSplineUrl(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || /[\s\\]/.test(trimmed) || trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('./') || trimmed.startsWith('/')) {
    const cleanPath = trimmed.split(/[?#]/, 1)[0].toLowerCase();
    return cleanPath.endsWith('.splinecode') && !cleanPath.endsWith('/.splinecode');
  }
  try {
    const parsed = new URL(trimmed);
    const pathname = parsed.pathname.toLowerCase();
    return (
      parsed.protocol === 'https:'
      && parsed.hostname.toLowerCase() === 'prod.spline.design'
      && parsed.port === ''
      && !parsed.username
      && !parsed.password
      && pathname.endsWith('.splinecode')
      && !pathname.endsWith('/.splinecode')
    );
  } catch {
    return false;
  }
}

const STAGE_3D_CUE_RE = /\bdata-3d-(?:stage|scene|model|object|label)\b|\b(?:id|class|className)\s*=\s*(?:\{\s*)?["'`][^"'`]*\b(?:stage-3d|scene-3d|viewer-3d|hero-3d(?:-stage)?|model-3d|fake-3d|3d-stage|3d-scene|3d-viewer|3d-model)\b[^"'`]*["'`]/i;
const REAL_3D_RUNTIME_RE = /<spline-viewer\b|<canvas\b|\b(?:@splinetool|GLTFLoader|useGLTF|WebGLRenderer)\b|\.(?:splinecode|glb|gltf)\b|<iframe\b[^>]*\b(?:data-3d-stage|3d-stage|stage-3d|spline|sketchfab)\b/i;
const DELEGATED_3D_COMPONENT_RE = /\bimport\s+[^;\n]*(?:Spline|Scene|Canvas|Stage3D|Model3D|Viewer3D|Three|WebGL)|<[A-Z]\w*(?:Spline|Scene|Canvas|3D|Model|Viewer|Stage)\b/;

function matchCssFake3d(code) {
  return code.match(/\btransform-style\s*:\s*preserve-3d\b|\btransformStyle\s*:\s*["']preserve-3d["']|\bpreserve-3d\b/i)
    || (/\brotateX\s*\(/i.test(code) && /\brotateY\s*\(/i.test(code) ? code.match(/\brotateX\s*\(/i) : null);
}

export function checkFake3dShortcuts(file, content) {
  if (NATIVE_MOBILE_FILE.test(file) || /\.(?:css|scss|sass)$/i.test(file)) return [];
  const findings = [];
  const code = maskCommentsPreservingLines(content, file);

  // 1. Unreplaced / empty / invalid <spline-viewer> or @splinetool/react-spline <Spline> URL (Hard Gate 2 / R12)
  const placeholderUrlRe = /(?:REPLACE_WITH|PLACEHOLDER|YOUR_SCENE|EXAMPLE_SCENE|XXXXX|\bTODO\b)|^#$/i;
  const reportedSplineLines = new Set();

  const validateSplineTag = (tagIndex, tagLabel, attrs, attrName) => {
    const hasSpread = /\{\s*\.\.\./.test(attrs);
    const staticRe = new RegExp(`(?<![A-Za-z0-9_:-])${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
    const jsxLiteralRe = new RegExp(`(?<![A-Za-z0-9_:-])${attrName}\\s*=\\s*\\{\\s*(?:"([^"]*)"|'([^']*)'|\`([^\`$]*)\`)\\s*\\}`, 'i');
    const dynamicRe = new RegExp(`(?<![A-Za-z0-9_:-])(?:${attrName}\\s*=\\s*\\{|:${attrName}\\s*=|v-bind:${attrName}\\s*=)`, 'i');
    const staticUrl = attrs.match(staticRe);
    const jsxLiteralUrl = attrs.match(jsxLiteralRe);
    const hasDynamicUrl = dynamicRe.test(attrs);
    if (staticUrl || jsxLiteralUrl) {
      const raw = (staticUrl ? (staticUrl[1] ?? staticUrl[2]) : (jsxLiteralUrl[1] ?? jsxLiteralUrl[2] ?? jsxLiteralUrl[3]) ?? '').trim();
      if (!raw || placeholderUrlRe.test(raw) || !isValidSplineUrl(raw)) {
        const f = finding(
          file,
          content,
          tagIndex,
          'fake-3d-placeholder-spline',
          'error',
          `<${tagLabel}> has an empty, placeholder, or non-.splinecode ${attrName} ("${raw || '(empty)'}"); complete the Track 1 Mandatory Browser Hold flow and export a real https://prod.spline.design/.../scene.splinecode URL.`
        );
        reportedSplineLines.add(f.line);
        findings.push(f);
      }
    } else if (!hasDynamicUrl && !hasSpread) {
      const f = finding(
        file,
        content,
        tagIndex,
        'fake-3d-placeholder-spline',
        'error',
        `<${tagLabel}> is missing a real ${attrName}="https://prod.spline.design/.../scene.splinecode" attribute (R12 AUTO-VETO).`
      );
      reportedSplineLines.add(f.line);
      findings.push(f);
    }
  };

  for (const match of code.matchAll(/<spline-viewer(?=[\s/>])/gi)) {
    const tag = extractOpeningTagAttrs(code, match.index, 'spline-viewer'.length);
    if (tag) validateSplineTag(match.index, 'spline-viewer', tag.attrs, 'url');
  }

  const usesReactSpline = /@splinetool\/react-spline/i.test(code);
  for (const match of code.matchAll(/<Spline(?=[\s/>])/g)) {
    const tag = extractOpeningTagAttrs(code, match.index, 'Spline'.length);
    if (tag && (usesReactSpline || /(?<![A-Za-z0-9_:-])scene\s*=/i.test(tag.attrs))) {
      validateSplineTag(match.index, 'Spline', tag.attrs, 'scene');
    }
  }

  // Catch variable-indirected placeholder or invalid .splinecode URL literals (including non-allowlisted domains)
  for (const match of code.matchAll(/(["'`])((?:https?:[/][/]prod\.spline\.design\/[^"'`\s]+|[^"'`\s]+\.splinecode(?:[?#][^"'`\s]*)?))\1/gi)) {
    const raw = match[2];
    const isTemplateInterp = match[1] === '`' && raw.includes('${');
    if (isTemplateInterp && !placeholderUrlRe.test(raw)) continue;
    const looksLikeUrlOrPath = /[:/]/.test(raw) || placeholderUrlRe.test(raw);
    if (!looksLikeUrlOrPath) continue;
    if (placeholderUrlRe.test(raw) || !isValidSplineUrl(raw)) {
      const loc = location(content, match.index);
      if (!reportedSplineLines.has(loc.line)) {
        reportedSplineLines.add(loc.line);
        findings.push(finding(
          file,
          content,
          match.index,
          'fake-3d-placeholder-spline',
          'error',
          `Placeholder or invalid Spline scene URL literal ("${raw}"); export a real https://prod.spline.design/.../scene.splinecode URL during the Track 1 Mandatory Browser Hold flow.`
        ));
      }
    }
  }

  // 2. Raw Three.js / R3F primitive sculpting or primitive + floating 3D label without real .glb/.splinecode (R12)
  const hasReal3dAsset = /\b(?:GLTFLoader|useGLTF|OBJLoader|FBXLoader|SplineViewer|@splinetool\/viewer|@splinetool\/react-spline)\b|<spline-viewer\b|\.(?:glb|gltf|splinecode)\b/i.test(code);
  if (!hasReal3dAsset) {
    const primRegex = /\bnew\s+(?:THREE\.)?(?:Box|Cylinder|Sphere|Cone|Torus|TorusKnot|Octahedron|Icosahedron|Dodecahedron|Capsule|Extrude)Geometry\s*\(|<(?:box|cylinder|sphere|cone|torus|torusKnot|octahedron|icosahedron|dodecahedron|capsule|extrude)Geometry\b/g;
    const allPrimitives = [...code.matchAll(primRegex)];
    const visiblePrimitives = allPrimitives.filter((m, idx) => {
      const isJsxPrim = m[0].startsWith('<');
      let prevBound = Math.max(0, m.index - 120, idx > 0 ? allPrimitives[idx - 1].index + allPrimitives[idx - 1][0].length : 0);
      if (!isJsxPrim) {
        const lastSemi = code.lastIndexOf(';', m.index);
        if (lastSemi >= prevBound) prevBound = lastSemi + 1;
      }
      const nextBound = Math.min(code.length, m.index + 240, idx + 1 < allPrimitives.length ? allPrimitives[idx + 1].index : code.length);
      const scope = code.slice(prevBound, nextBound);
      return !/\bvisible\s*[:=]\s*\{?\s*false\s*\}?/i.test(scope);
    });
    const hasFloating3dLabel = /\b(?:data-3d-(?:label|hotspot|badge)|data-hotspot|label-3d|badge-3d|hud-label)\b|<Html\b|\bCSS2DObject\b|\bCSS3DObject\b/.test(code);
    if (visiblePrimitives.length >= 3) {
      findings.push(finding(
        file,
        content,
        visiblePrimitives[0].index,
        'fake-3d-primitive-assembly',
        'error',
        `Raw Three.js primitive assembly (${visiblePrimitives.length} primitive geometries without .glb/.gltf/.splinecode) violates R12 Total Fake-3D Ban; use Track 1 <spline-viewer> or a real CC0/Blender .glb model.`
      ));
    } else if (visiblePrimitives.length >= 1 && hasFloating3dLabel) {
      findings.push(finding(
        file,
        content,
        visiblePrimitives[0].index,
        'fake-3d-primitive-assembly',
        'error',
        'Raw Three.js primitive paired with a floating 3D label violates R12 Total Fake-3D Ban; load a real .splinecode or CC0/Blender .glb mesh.'
      ));
    }
  }

  // 3. CSS/SVG Fake-3D Stage Shortcut (flat SVG hexagons/rects or CSS preserve-3d boxes in a 3D stage without real 3D runtime)
  if (/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) {
    const stageCueMatch = code.match(STAGE_3D_CUE_RE);
    const hasReal3dRuntime = REAL_3D_RUNTIME_RE.test(code);
    const hasDelegated3dComponent = DELEGATED_3D_COMPONENT_RE.test(code);

    if (stageCueMatch && !hasReal3dRuntime && !hasDelegated3dComponent) {
      const cssFakeMatch = matchCssFake3d(code);
      if (cssFakeMatch) {
        findings.push(finding(
          file,
          content,
          cssFakeMatch.index,
          'fake-3d-css-svg-stage',
          'error',
          'CSS 3D box/transform mockup inside a 3D stage without <spline-viewer>, <canvas>, or .glb violates R12 Total Fake-3D Ban; use a real 3D asset.'
        ));
      } else {
        for (const svgMatch of code.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)) {
          const attrs = svgMatch[1] || '';
          const inner = svgMatch[2] || '';
          const hasPolygon = /<polygon\b/i.test(inner);
          const vb = attrs.match(/\bviewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/i);
          const wAttr = attrs.match(/\bwidth\s*=\s*["'](\d+(?:\.\d+)?)/i);
          const hAttr = attrs.match(/\bheight\s*=\s*["'](\d+(?:\.\d+)?)/i);
          const hasLargeSizeClass = /\b(?:w|h|size)-(?:28|[3-9]\d|full|screen|\[(?:\d{3,}px|(?:[7-9]|\d{2,})rem|[2-9]\d(?:vw|vh|%))\])(?=\s|["'`}]|$)/.test(attrs);
          const isLargeSvg = hasLargeSizeClass
            || (vb && (Number(vb[1]) >= 100 || Number(vb[2]) >= 100))
            || (wAttr && Number(wAttr[1]) >= 100)
            || (hAttr && Number(hAttr[1]) >= 100);
          const hasMockShapes = /<(?:polygon|rect|path|ellipse)\b/i.test(inner);
          if (hasPolygon || (isLargeSvg && hasMockShapes)) {
            findings.push(finding(
              file,
              content,
              svgMatch.index,
              'fake-3d-css-svg-stage',
              'error',
              'Inline SVG hexagon/rectangle mockup inside a 3D stage without <spline-viewer>, <canvas>, or .glb violates R12 Total Fake-3D Ban; load a real .splinecode or CC0/Blender .glb model.'
            ));
            break;
          }
        }
      }
    }
  }

  return findings;
}

export function checkSplitCssFake3dStage(contentsByFile, existingFindings = []) {
  if (existingFindings.some((f) => f.rule === 'fake-3d-css-svg-stage')) return [];
  const entries = [...contentsByFile.entries()];
  const maskedEntries = entries.map(([file, content]) => [file, content, maskCommentsPreservingLines(content, file)]);
  const hasStageMarkup = maskedEntries.some(([file, , code]) =>
    /\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file) && STAGE_3D_CUE_RE.test(code)
  );
  if (!hasStageMarkup) return [];
  const hasRealRuntimeAnywhere = maskedEntries.some(([, , code]) =>
    REAL_3D_RUNTIME_RE.test(code) || DELEGATED_3D_COMPONENT_RE.test(code)
  );
  if (hasRealRuntimeAnywhere) return [];
  for (const [file, content, code] of maskedEntries) {
    if (!/\.(?:css|scss|sass)$/i.test(file)) continue;
    const cssFakeMatch = matchCssFake3d(code);
    if (cssFakeMatch) {
      return [finding(
        file,
        content,
        cssFakeMatch.index,
        'fake-3d-css-svg-stage',
        'error',
        'CSS 3D box/transform mockup paired with a 3D stage markup file without <spline-viewer>, <canvas>, or .glb violates R12 Total Fake-3D Ban; use a real 3D asset.'
      )];
    }
  }
  return [];
}

export function check3dHudOverlapRisk(file, content) {
  if (!/\.(?:css|scss|sass|html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return [];
  const findings = [];
  const code = maskCommentsPreservingLines(content, file);
  const centerStackRe = /(?:\btop-(?:1\/2|\[50%\])(?=\s|["'`}]|$)[^"'`}]*\bleft-(?:1\/2|\[50%\])(?=\s|["'`}]|$)|\bleft-(?:1\/2|\[50%\])(?=\s|["'`}]|$)[^"'`}]*\btop-(?:1\/2|\[50%\])(?=\s|["'`}]|$)|\binset-0\b[^"'`}]*\b(?:items-center|place-items-center)\b|\b(?:items-center|place-items-center)\b[^"'`}]*\binset-0\b|\binset\s*:\s*["']?0(?:px)?["']?[^}>]*(?:\bplace-items\s*:\s*["']?center["']?|\balign-items\s*:\s*["']?center["']?[^}>]*\bjustify-content\s*:\s*["']?center["']?)|\btop\s*:\s*["']?50%["']?[^}>]*\bleft\s*:\s*["']?50%["']?|\bleft\s*:\s*["']?50%["']?[^}>]*\btop\s*:\s*["']?50%["']?)/i;
  const reportedLines = new Set();
  for (const match of code.matchAll(/\b(?:data-3d-(?:label|hotspot|badge)|data-hotspot)\b|\brole\s*=\s*["']tooltip["']|(?:\.|["'\s])(?:label-3d|badge-3d|hud-label|tooltip|hotspot)\b/gi)) {
    const tagCtx = extractElementOrRuleContext(file, code, match.index);
    if (centerStackRe.test(tagCtx)) {
      const f = finding(
        file,
        content,
        match.index,
        'hud-3d-overlap-risk',
        'warning',
        'Center-screen positioned 3D label/tooltip/hotspot risks colliding with underlying <h1>/<h2>/<p> copy (R13); anchor 3D labels in lateral margins and verify 0 getBoundingClientRect() overlaps in PLAN 3.'
      );
      if (!reportedLines.has(f.line)) {
        reportedLines.add(f.line);
        findings.push(f);
      }
    }
  }
  return findings;
}

export function check3dDebugAndDemoSlop(file, content) {
  if (NATIVE_MOBILE_FILE.test(file) || !FRONTEND_FILE.test(file)) return [];
  const findings = [];
  const code = maskCommentsPreservingLines(content, file);

  // 1. Hard ban on generic Khronos/demo 3D placeholder assets (severity: error)
  const demoAssetRe = /(?:KhronosGroup\/glTF-Sample-Assets|glTF-Sample-Models|\b(?:DamagedHelmet|FlightHelmet|BoxTextured)\b|\b(?:Duck|Avocado|Lantern|BoomBox)\.glb\b)/gi;
  const reportedDemoLines = new Set();
  for (const match of code.matchAll(demoAssetRe)) {
    const f = finding(
      file,
      content,
      match.index,
      'demo-3d-placeholder-asset',
      'error',
      `Generic 3D demo placeholder asset ("${match[0]}") is banned; load a domain-matched real .glb (Poly Pizza, Kenney, Quaternius, NASA, Smithsonian, Sketchfab CC0/CC-BY, or Blender MCP) or a remixed Spline scene.`
    );
    if (!reportedDemoLines.has(f.line)) {
      reportedDemoLines.add(f.line);
      findings.push(f);
    }
  }

  if (!/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return findings;

  // 2. Hard ban on visible 3D technical debug metadata & debug camera/lighting clusters (severity: error)
  const masked = maskNonMarkup(content);
  const maskedNoFooter = maskPreservingLines(masked, /<footer\b[^>]*>[\s\S]*?<\/footer>/gi);
  const reportedDebugLines = new Set();
  const pushDebug = (index, msg) => {
    const f = finding(file, content, index, 'visible-3d-debug-ui', 'error', msg);
    if (!reportedDebugLines.has(f.line)) {
      reportedDebugLines.add(f.line);
      findings.push(f);
    }
  };

  const techLabelChecks = [
    { regex: /\b\d[\d,]*\s*tris\b/gi, label: 'triangle count ("tris")' },
    { regex: /\bPBR\s+Maps?\b/gi, label: '"PBR Maps"' },
    { regex: /\bMetalRough\b/gi, label: '"MetalRough"' },
    { regex: /\bAlbedo\b[^<\n]{0,20}\bNormal\b/gi, label: '"Albedo / Normal" shader map spec' },
    { regex: /\bSTUDIO\s+PBR\b/gi, label: '"STUDIO PBR"' },
    { regex: /\bKHRONOS\s+GLTF\b/gi, label: '"KHRONOS GLTF"' },
    { regex: /\bGLTF\s*2\.0\b/gi, label: '"GLTF 2.0"' },
  ];

  const textNodeRegex = />([^<>{}]+)</g;
  for (const nodeMatch of masked.matchAll(textNodeRegex)) {
    const rawText = nodeMatch[1];
    if (!rawText || !rawText.trim()) continue;
    const nodeOffset = nodeMatch.index + 1;
    for (const check of techLabelChecks) {
      for (const hit of rawText.matchAll(check.regex)) {
        pushDebug(
          nodeOffset + hit.index,
          `Visible 3D technical debug metadata (${check.label}: "${hit[0].trim()}") detected in production UI; remove internal rendering telemetry from user-facing copy.`
        );
      }
    }
  }

  // Hero CC-BY 4.0 eyebrow/badge check (legitimate <footer> credit is excluded)
  const h1Match = maskedNoFooter.match(/<h1\b/i);
  if (h1Match) {
    const heroStart = Math.max(0, h1Match.index - 1800);
    const afterH1 = maskedNoFooter.indexOf('</section>', h1Match.index);
    const heroEnd = afterH1 !== -1 ? Math.min(maskedNoFooter.length, afterH1) : Math.min(maskedNoFooter.length, h1Match.index + 1200);
    const heroSlice = maskedNoFooter.slice(heroStart, heroEnd);
    for (const nodeMatch of heroSlice.matchAll(textNodeRegex)) {
      const rawText = nodeMatch[1];
      if (!rawText) continue;
      for (const hit of rawText.matchAll(/\bCC-BY\s*4\.0\b/gi)) {
        pushDebug(
          heroStart + nodeMatch.index + 1 + hit.index,
          `License string "${hit[0].trim()}" placed in hero eyebrow/content; move CC-BY attribution cleanly to the footer or NOTICE.`
        );
      }
    }
  }

  // Debug camera/lighting controls & button clusters
  const controlEntries = [];
  for (const m of masked.matchAll(/<(?:button|a|label)\b[^>]*>([\s\S]{1,140}?)<\/(?:button|a|label)>/gi)) {
    const cleanText = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) continue;
    controlEntries.push({ index: m.index, text: cleanText });
    if (/\b(?:Gold\s+Key|Wireframe|Bounding\s+Box)\b/i.test(cleanText) || /^(?:show\s+|toggle\s+)?normals$/i.test(cleanText)) {
      pushDebug(
        m.index,
        `Visible 3D debug/lighting button ("${cleanText.slice(0, 45)}") detected; remove viewport debugging controls from production UI.`
      );
    }
  }
  const hasCloseUp = controlEntries.find((c) => /\bclose[\s-]?up\b/i.test(c.text));
  const hasProfile = controlEntries.find((c) => /^profile(?:\s+view)?$/i.test(c.text));
  const hasResetView = controlEntries.find((c) => /\breset\s+(?:view|camera|3d)\b/i.test(c.text));
  if (hasCloseUp && hasProfile && hasResetView) {
    const clusterIdx = Math.min(hasCloseUp.index, hasProfile.index, hasResetView.index);
    pushDebug(
      clusterIdx,
      `3D debug camera button cluster detected ("${hasCloseUp.text}" + "${hasProfile.text}" + "${hasResetView.text}"); keep only clean product interaction (e.g. Inspect 3D / ESC) instead of studio camera debug buttons.`
    );
  }

  // 3. Lazy AI Hero Slop detector (severity: warning)
  if (h1Match) {
    const preH1Start = Math.max(0, h1Match.index - 1200);
    const preH1Slice = masked.slice(preH1Start, h1Match.index);
    const heroSectionEndIdx = masked.indexOf('</section>', h1Match.index);
    const heroRegionEnd = heroSectionEndIdx !== -1
      ? Math.min(masked.length, heroSectionEndIdx + 10)
      : Math.min(masked.length, h1Match.index + 3500);
    const heroRegion = masked.slice(preH1Start, heroRegionEnd);

    const lazyEyebrowRe = /\b(?:GLOBAL\s+[A-Z0-9\s-]{2,32}\s+INTELLIGENCE|COMMAND\s+CENTER)\b/i;
    let eyebrowHit = null;
    for (const nodeMatch of preH1Slice.matchAll(textNodeRegex)) {
      const hit = nodeMatch[1].match(lazyEyebrowRe);
      if (hit) {
        eyebrowHit = { text: hit[0].trim(), index: preH1Start + nodeMatch.index + 1 + hit.index };
        break;
      }
    }

    if (eyebrowHit) {
      const hasTwoColGridInMarkup = /\bgrid-cols-2\b|\brepeat\s*\(\s*2\s*,/i.test(heroRegion);
      const hasTwoColStatCss = /(?:stat|metric|kpi|hero)[^{]*\{[^}]*grid-template-columns\s*:\s*(?:repeat\(\s*2\s*,|1fr\s+1fr)/i.test(code);
      const statCardMatches = [...heroRegion.matchAll(/\b(?:stat|metric|kpi)[-_]?(?:card|item|box|tile|cell)\b/gi)];
      const has2x2StatGrid = (hasTwoColGridInMarkup || hasTwoColStatCss) && (statCardMatches.length >= 4 || (heroRegion.match(/<(?:div|article|li)\b[^>]*>/gi) || []).length >= 4);
      if (has2x2StatGrid) {
        findings.push(finding(
          file,
          content,
          eyebrowHit.index,
          'lazy-ai-hero-slop',
          'warning',
          `Lazy AI hero template pattern detected ("${eyebrowHit.text}" eyebrow above <h1> paired with a 2x2 hero stat-card grid); replace with domain-authentic editorial hierarchy and focal visual.`
        ));
      }
    }
  }

  return findings;
}

export function checkAiDigitalFootprint(file, content) {
  if (!FRONTEND_FILE.test(file)) return [];
  const findings = [];
  const code = maskCommentsPreservingLines(content, file);
  const reportedErrorLines = new Set();
  const reportedWarnLines = new Set();

  const pushFootprint = (index, rule, severity, msg) => {
    const f = finding(file, content, index, rule, severity, msg);
    const seen = severity === 'error' ? reportedErrorLines : reportedWarnLines;
    if (!seen.has(f.line)) {
      seen.add(f.line);
      findings.push(f);
    }
  };

  // 1. Giveaway AI class/variable/ID names in active code (severity: error)
  const giveawayIdRe = /\b(?:ai-generated|aiGenerated|slop-card|slopCard|wrapper-box|wrapperBox|hero-wrapper-container|anti-ui-slop|magic-glow-card|generated-by-ai)\b/gi;
  for (const m of code.matchAll(giveawayIdRe)) {
    pushFootprint(
      m.index,
      'ai-digital-footprint',
      'error',
      `AI-giveaway identifier ("${m[0]}") violates Zero AI Digital Footprint; rename after a concrete domain entity.`
    );
  }

  // 2. AI generator metadata in HTML <meta> tags (severity: error)
  if (/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) {
    for (const m of code.matchAll(/<meta\b[^>]*\bname\s*=\s*["'](?:generator|author)["'][^>]*>/gi)) {
      if (/\b(?:chatgpt|claude|gemini|openai|anthropic|antigravity|ai[- ]generated|llm|anti-ui-slop)\b/i.test(m[0])) {
        pushFootprint(
          m.index,
          'ai-digital-footprint',
          'error',
          `AI generator metadata leaked into <meta> tag ("${m[0].slice(0, 70)}"); remove AI provenance stamps from production markup.`
        );
      }
    }
  }

  // 3. Explicit AI generator comments (severity: error)
  const aiGenCommentRe = /(?:<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*)/g;
  const obviousHtmlCommentRe = /^<!--\s*(?:(?:start|end)\s+of\s+)?(?:main\s+)?(?:hero|header|navigation|navbar|nav|footer|features?|pricing|testimonials?|about|contact|cta|main\s+content|sidebar|card|button|grid)\s+(?:section|area|container|wrapper|component|block|start|end)\s*-->$/i;
  const obviousJsCommentRe = /^\/\/\s*(?:(?:render(?:ing)?|display(?:ing)?)\s+(?:the\s+)?(?:main\s+)?(?:hero|header|navbar|navigation|footer|card|button|list|form|modal|content|page|component|section)\b|(?:handle|define|initialize|set\s+up)\s+(?:the\s+)?(?:button\s+)?(?:click|submit|state|variables?|props?|hooks?)\b)/i;
  const obviousCssCommentRe = /^\/\*\s*(?:main\s+)?(?:hero|header|navigation|navbar|footer|card|button|container|wrapper|global|base|general)\s+(?:section\s+)?styles?\s*\*\/$/i;

  for (const m of content.matchAll(aiGenCommentRe)) {
    const raw = m[0];
    // Skip URLs containing "//" like https://...
    if (raw.startsWith('//') && m.index > 0 && content[m.index - 1] === ':') continue;
    const trimmed = raw.trim();
    if (/\b(?:generated\s+(?:by|with)\s+(?:ai|chatgpt|claude|gemini|llm|openai|anthropic)|created\s+by\s+(?:an?\s+)?(?:ai|chatgpt|claude|gemini)|built\s+with\s+(?:chatgpt|claude|gemini))\b/i.test(trimmed)) {
      pushFootprint(
        m.index,
        'ai-digital-footprint',
        'error',
        `AI generator comment ("${trimmed.slice(0, 65)}") leaks AI digital footprint; remove generated-by banners from shipped code.`
      );
      continue;
    }
    if (obviousHtmlCommentRe.test(trimmed) || obviousJsCommentRe.test(trimmed) || obviousCssCommentRe.test(trimmed)) {
      pushFootprint(
        m.index,
        'ai-obvious-comment',
        'warning',
        `Redundant AI tutorial comment ("${trimmed.slice(0, 65)}") narrates the obvious; remove boilerplate comments and comment only non-obvious invariants or browser workarounds.`
      );
    }
  }

  return findings;
}

export function checkRigidViewportHeight(file, content) {
  if (NATIVE_MOBILE_FILE.test(file) || !FRONTEND_FILE.test(file)) return [];
  const code = maskCommentsPreservingLines(content, file);
  // Zero false positives: skip whenever the file declares any dynamic viewport unit (dvh/svh/lvh)
  if (/\b\d+(?:\.\d+)?(?:dvh|svh|lvh)\b|\b(?:min-h|max-h|h)-(?:dvh|svh|lvh)\b/i.test(code)) return [];
  const findings = [];
  const reportedLines = new Set();
  for (const match of code.matchAll(/(?<![-\w])(?:min-h-screen|h-screen)(?![-\w])|\b100vh\b/g)) {
    const f = finding(
      file,
      content,
      match.index,
      'rigid-100vh',
      'warning',
      `Rigid "${match[0]}" viewport height without any dvh/svh/lvh dynamic unit in this file risks mobile address-bar clipping; prefer 100dvh/100svh (or pair 100vh fallback with 100dvh).`
    );
    if (!reportedLines.has(f.line)) {
      reportedLines.add(f.line);
      findings.push(f);
    }
  }
  return findings;
}

export function checkTopLayerZIndexHack(file, content) {
  if (NATIVE_MOBILE_FILE.test(file) || !FRONTEND_FILE.test(file)) return [];
  const code = maskCommentsPreservingLines(content, file);
  const findings = [];
  const reportedLines = new Set();

  const reportAt = (index, targetLabel) => {
    const f = finding(
      file,
      content,
      index,
      'toplayer-zindex-hack',
      'info',
      `Explicit z-index applied directly to ${targetLabel}; native browser Top Layer (showModal() / popover) already stacks above all z-index layers.`
    );
    if (!reportedLines.has(f.line)) {
      reportedLines.add(f.line);
      findings.push(f);
    }
  };

  if (/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) {
    const zIndexInAttrsRe = /(?<![-\w])(?:[a-z0-9-]+:)*z-(?:\d+|\[[^\]]+\])(?![-\w])|\bz-?index\s*:\s*(?:["'`]?\s*-?\d+|\{[^}]*\d+)/i;
    const popoverAttrRe = /(?<![-\w])popover(?:\s*=\s*(?:["'](?:auto|manual|hint|)["']|\{\s*(?:true|["'](?:auto|manual|hint|)["'])\s*\})|(?=\s|\/|$))/i;
    for (const match of code.matchAll(/<([A-Za-z][A-Za-z0-9-]*)(?=[\s/>])/g)) {
      const tagName = match[1];
      const tag = extractOpeningTagAttrs(code, match.index, tagName.length);
      if (!tag) continue;
      const isDialog = tagName.toLowerCase() === 'dialog';
      const hasPopover = !isDialog && popoverAttrRe.test(tag.attrs);
      if ((isDialog || hasPopover) && zIndexInAttrsRe.test(tag.attrs)) {
        reportAt(match.index, isDialog ? '<dialog>' : '[popover] element');
      }
    }
  }

  const scanCssForTopLayerZ = (cssChunk, baseOffset) => {
    for (const ruleMatch of cssChunk.matchAll(/([^{};@]+)\{([^{}]+)\}/g)) {
      const selector = ruleMatch[1];
      const decls = ruleMatch[2];
      let zMatch = null;
      for (const zm of decls.matchAll(/\bz-index\s*:\s*([^;}\n]+)/gi)) {
        const val = zm[1].trim();
        if (!/^(?:auto|inherit|initial|unset|revert)(?:\s*!important)?$/i.test(val)) {
          zMatch = zm;
          break;
        }
      }
      if (!zMatch) continue;
      let matchedLabel = null;
      for (const branch of selector.split(',')) {
        const subject = branch.trim().split(/[\s>+~]+/).at(-1) || '';
        if (/^dialog(?=$|[.#:\[])/i.test(subject)) {
          matchedLabel = '<dialog>';
          break;
        }
        if (/\[popover(?:[~|^$*]?=[^\]]*)?\]/i.test(subject)) {
          matchedLabel = '[popover]';
          break;
        }
      }
      if (matchedLabel) {
        const declStart = ruleMatch.index + ruleMatch[0].indexOf('{') + 1;
        reportAt(baseOffset + declStart + zMatch.index, matchedLabel);
      }
    }
  };

  if (/\.(?:css|scss|sass)$/i.test(file)) {
    scanCssForTopLayerZ(code, 0);
  } else if (/\.(?:html|vue|svelte|astro)$/i.test(file)) {
    for (const styleMatch of code.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const bodyStart = styleMatch.index + styleMatch[0].indexOf('>') + 1;
      scanCssForTopLayerZ(styleMatch[1], bodyStart);
    }
  }

  return findings;
}

function extractBalancedSvgInner(code, afterOpenIndex) {
  let depth = 1;
  let cursor = afterOpenIndex;
  const tagRe = /<\/?svg(?=[\s/>])/gi;
  tagRe.lastIndex = cursor;
  let m;
  while ((m = tagRe.exec(code)) !== null) {
    if (m[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) return code.slice(afterOpenIndex, m.index);
    } else {
      const nested = extractOpeningTagAttrs(code, m.index, 3);
      if (nested && !/\/\s*$/.test(nested.attrs)) depth += 1;
    }
  }
  return '';
}

export function checkSvgDiagramA11y(file, content) {
  if (!/\.(?:html|jsx|tsx|vue|svelte|astro)$/i.test(file)) return [];
  const code = maskCommentsPreservingLines(content, file);
  const findings = [];

  for (const match of code.matchAll(/<svg(?=[\s/>])/gi)) {
    const tag = extractOpeningTagAttrs(code, match.index, 3);
    if (!tag) continue;
    const attrs = tag.attrs;
    const isSelfClosing = /\/\s*$/.test(attrs);

    const wMatch = attrs.match(/(?<![-\w:])width\s*=\s*(?:["']\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*["']|\{\s*(\d+(?:\.\d+)?)\s*\})/i);
    const hMatch = attrs.match(/(?<![-\w:])height\s*=\s*(?:["']\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*["']|\{\s*(\d+(?:\.\d+)?)\s*\})/i);
    const vbMatch = attrs.match(/(?<![-\w:])viewBox\s*=\s*(?:["']\s*[+-]?\d*\.?\d+[\s,]+[+-]?\d*\.?\d+[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)\s*["']|\{\s*["'`]\s*[+-]?\d*\.?\d+[\s,]+[+-]?\d*\.?\d+[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)\s*["'`]\s*\})/i);

    const w = wMatch ? Number(wMatch[1] ?? wMatch[2]) : null;
    const h = hMatch ? Number(hMatch[1] ?? hMatch[2]) : null;
    const vbW = vbMatch ? Number(vbMatch[1] ?? vbMatch[3]) : null;
    const vbH = vbMatch ? Number(vbMatch[2] ?? vbMatch[4]) : null;

    const hasExplicitLargeDim = (w !== null && w >= 200) || (h !== null && h >= 200);
    const hasExplicitSmallBox = (w !== null && w < 200) || (h !== null && h < 200);
    const hasTinyIconClass = /\b(?:w|h|size)-(?:[1-9]|1[0-2])\b/.test(attrs);
    const hasLargeViewBox = ((vbW !== null && vbW >= 200) || (vbH !== null && vbH >= 200))
      && !hasExplicitSmallBox
      && !hasTinyIconClass;

    if (!hasExplicitLargeDim && !hasLargeViewBox) continue;

    const isDecorative = /(?<![-\w:])aria-hidden\s*=\s*(?:["']true["']|\{\s*true\s*\})|(?<![-\w:])aria-hidden(?=\s|\/|$)/i.test(attrs)
      || /(?<![-\w:])role\s*=\s*(?:["'](?:presentation|none)["']|\{\s*["'](?:presentation|none)["']\s*\})/i.test(attrs);
    if (isDecorative) continue;

    const hasAriaName = /(?<![-\w:])aria-label(?:ledby)?\s*=\s*(?:["'][^"'\s][^"']*["']|\{[^}]+\})/i.test(attrs);
    if (hasAriaName) continue;

    const inner = isSelfClosing ? '' : extractBalancedSvgInner(code, tag.endIndex + 1);
    const hasInnerTitle = /<title\b[^>]*>[\s\S]*?\S[\s\S]*?<\/title>/i.test(inner);
    if (hasInnerTitle) continue;

    findings.push(finding(
      file,
      content,
      match.index,
      'svg-diagram-a11y',
      'warning',
      'Large <svg> (>= 200px) lacks an accessible name; add an inner <title>, aria-label/aria-labelledby, or mark decorative diagrams with aria-hidden="true" / role="presentation".'
    ));
  }
  return findings;
}

export function collectLabels(file, content) {
  const labels = [];
  for (const match of content.matchAll(/<(?:button|a|Button|Link)\b[^>]*>([^<{]{1,40})<\//g)) {
    const text = match[1]
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/[!?.…]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    const intent = INTENTS.find(([, pattern]) => pattern.test(text))?.[0];
    if (intent) labels.push({ file, ...location(content, match.index), intent, text });
  }
  return labels;
}

export function duplicateLabelFindings(labels) {
  const byIntent = new Map();
  for (const label of labels) byIntent.set(label.intent, [...(byIntent.get(label.intent) || []), label]);
  return [...byIntent.values()].flatMap(group => {
    const texts = [...new Set(group.map(label => label.text))];
    if (texts.length < 2) return [];
    const first = group[0];
    return [{
      file: first.file, line: first.line, column: first.column, rule: 'duplicate-label', severity: 'warning',
      message: `One intent, several labels: ${texts.map(text => `"${text}"`).join(', ')}. Pick one wording.`,
    }];
  });
}

export function collectRadii(content, file = '') {
  const values = new Set();
  for (const match of content.matchAll(/\brounded(?:-(?:t|b|l|r|tl|tr|bl|br))?-\[([0-9.]+)(px|rem)\]/g)) {
    const px = match[2] === 'rem' ? Number(match[1]) * 16 : Number(match[1]);
    if (px >= 999 && isWhitelistedCircularNonControl(extractElementOrRuleContext(file, content, match.index))) continue;
    values.add(px);
  }
  for (const match of content.matchAll(/\brounded(?:-(?:t|b|l|r|tl|tr|bl|br))?(?:-(none|sm|md|lg|xl|2xl|3xl|full))?(?!-\[)\b/g)) {
    const full = match[0];
    if (match[1] !== undefined || full === 'rounded' || /^rounded-(?:t|b|l|r|tl|tr|bl|br)$/.test(full)) {
      if (match[1] === 'full' && isWhitelistedCircularNonControl(extractElementOrRuleContext(file, content, match.index))) continue;
      values.add(TAILWIND_RADIUS[match[1] || '']);
    }
  }
  for (const match of content.matchAll(/border-radius\s*:\s*([0-9.]+)(px|rem)/g)) {
    const px = match[2] === 'rem' ? Number(match[1]) * 16 : Number(match[1]);
    if (px >= 999 && isWhitelistedCircularNonControl(extractElementOrRuleContext(file, content, match.index))) continue;
    values.add(px);
  }
  return [...values].filter(value => Number.isFinite(value));
}

export function collectGreyFamilies(content) {
  const families = new Set();
  for (const match of content.matchAll(/\b(?:bg|text|border|ring|divide|from|via|to)-(gray|slate|zinc|neutral|stone)-\d{2,3}\b/g)) {
    families.add(match[1]);
  }
  return [...families];
}

function hueSectorFromHex(hex) {
  const value = hex.length === 4 ? hex.slice(1).split('').map(char => char + char).join('') : hex.slice(1, 7);
  const [r, g, b] = [0, 2, 4].map(start => Number.parseInt(value.slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.12 || max < 0.08) return null;
  const delta = max - min;
  const hue = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return SECTOR_NAMES[Math.round((hue * 60) / 30) % 12];
}

export function collectAccentHues(content) {
  const families = new Set();
  const ui = content
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/\b(?:fill|stroke|stop-color|stopColor|flood-color)\s*[=:]\s*["']?#[0-9a-f]{3,8}/gi, ' ');
  for (const match of ui.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const sector = hueSectorFromHex(match[0].toLowerCase());
    if (sector) families.add(sector);
  }
  for (const match of ui.matchAll(/\b(?:bg|text|border|from|to|ring)-([a-z]+)-(?:[4-7]00)\b/g)) {
    const name = match[1];
    if (!NEUTRALS.has(name)) families.add(TAILWIND_TO_SECTOR[name] || name);
  }
  return [...families];
}

export function expandInputs(paths) {
  const expanded = [];
  function walk(target) {
    let st;
    try { st = statSync(target); } catch { return; }
    if (st.isFile()) {
      if (FRONTEND_FILE.test(target)) expanded.push(target);
      return;
    }
    if (st.isDirectory()) {
      for (const entry of readdirSync(target, { withFileTypes: true })) {
        if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
        walk(join(target, entry.name));
      }
    }
  }
  for (const p of paths) walk(p);
  return [...new Set(expanded)];
}

export function countFinish(files, options = {}) {
  const findings = [];
  const labels = [];
  const radii = new Set();
  const hues = new Set();
  const greyFamilies = new Set();
  const scanned = [];
  const contentsByFile = new Map();
  const evidence = options.evidence || {};
  const targets = expandInputs(files);

  for (const file of targets) {
    let content;
    try {
      if (statSync(file).size > MAX_FILE_BYTES) continue;
      content = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    scanned.push(file);
    contentsByFile.set(file, content);
    findings.push(
      ...checkInertControls(file, content),
      ...checkHardcodedColors(file, content),
      ...checkMissingStates(file, content, evidence),
      ...checkGenericDashboard(file, content),
      ...checkEmojiInChrome(file, content),
      ...checkDecoration(file, content, options),
      ...checkSlopTypography(file, content),
      ...checkSlopCopy(file, content),
      ...checkSlopMotion(file, content),
      ...checkA11ySmoke(file, content),
      ...checkOffGridSpacing(file, content),
      ...checkPillGeometry(file, content, options),
      ...checkAiMicrocopyFiller(file, content, options),
      ...checkVisibleDebugPanels(file, content),
      ...checkStrictCsp(file, content, options),
      ...checkFake3dShortcuts(file, content),
      ...check3dHudOverlapRisk(file, content),
      ...check3dDebugAndDemoSlop(file, content),
      ...checkAiDigitalFootprint(file, content),
      ...checkRigidViewportHeight(file, content),
      ...checkTopLayerZIndexHack(file, content),
      ...checkSvgDiagramA11y(file, content),
    );
    labels.push(...collectLabels(file, content));
    for (const value of collectRadii(content, file)) radii.add(value);
    for (const hue of collectAccentHues(content)) hues.add(hue);
    for (const family of collectGreyFamilies(content)) greyFamilies.add(family);
  }

  findings.push(...duplicateLabelFindings(labels));
  findings.push(...checkCustomScrollbar(contentsByFile, options));
  findings.push(...checkSplitCssFake3dStage(contentsByFile, findings));

  const hasAnyNativeMobile = [...contentsByFile.entries()].some(([file, content]) => isNativePillFile(file, content));
  const scale = options.radiusScale || [];
  const offScale = scale.length
    ? [...radii].filter(value => !scale.includes(value) && !((options.allowPills || hasAnyNativeMobile) && value >= 999))
    : [];
  if (offScale.length) {
    findings.push({
      file: '(all)', line: 0, column: 0, rule: 'radius-off-scale', severity: 'warning',
      message: `Corner radii outside the stated scale: ${offScale.join(', ')}px.`,
    });
  }

  if (greyFamilies.size > 1) {
    findings.push({
      file: '(all)', line: 0, column: 0, rule: 'mixed-grey-families', severity: 'warning',
      message: `Mixed neutral grey families (${[...greyFamilies].join(', ')}); lock one grey family across the app.`,
    });
  }

  const maxAccents = Number.isInteger(options.maxAccents) ? options.maxAccents : 1;
  const nonSemanticHues = options.strictHues
    ? [...hues]
    : [...hues].filter(h => !SEMANTIC_SECTORS.has(h) && !SEMANTIC_TAILWIND_HUES.has(h));
  if (nonSemanticHues.length > maxAccents) {
    findings.push({
      file: '(all)', line: 0, column: 0, rule: 'multiple-accent-hues', severity: 'warning',
      message: `${nonSemanticHues.length} distinct accent hue(s) (${nonSemanticHues.join(', ')}) exceed the contract limit of ${maxAccents}.`,
    });
  }

  const counts = {
    scannedFiles: scanned.length,
    accentHues: [...hues],
    nonSemanticAccentHues: nonSemanticHues,
    greyFamilies: [...greyFamilies],
    radii: [...radii].sort((a, b) => a - b),
    errors: findings.filter(item => item.severity === 'error').length,
    warnings: findings.filter(item => item.severity === 'warning').length,
    infos: findings.filter(item => item.severity === 'info').length,
  };
  return { findings, counts };
}

function readManifestFile(manifestPath) {
  const parsed = JSON.parse(readFileSync(resolve(manifestPath), 'utf8'));
  const files = Array.isArray(parsed.files)
    ? parsed.files.map(entry => (typeof entry === 'string' ? entry : entry?.path)).filter(Boolean)
    : [];
  const evidence = parsed.evidence && typeof parsed.evidence === 'object' && !Array.isArray(parsed.evidence)
    ? parsed.evidence
    : {};
  return { files, evidence };
}

function printHelp() {
  console.log(`Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
Usage: node count-finish.mjs [options] <file-or-dir ...>

Always-on v8.0.0 Zero-Shortcut, Anti-Footprint & Craft Checks:
  R12 Fake-3D Ban              Flags placeholder/empty <spline-viewer url>, raw Three.js/R3F
                               primitive assemblies without .glb/.splinecode, and CSS/SVG fake-3D
                               stages (flat hexagons/rects/preserve-3d without real 3D runtime)
  demo-3d-placeholder-asset    [error] Blocks Khronos demo models (glTF-Sample-Assets/Models,
                               DamagedHelmet, FlightHelmet, Duck/Avocado/Lantern/BoomBox.glb, BoxTextured)
  visible-3d-debug-ui          [error] Blocks visible 3D telemetry/debug UI ("tris", "PBR Maps",
                               "MetalRough", "Albedo...Normal", "STUDIO PBR", "KHRONOS GLTF",
                               "GLTF 2.0", hero "CC-BY 4.0" eyebrow, Gold Key/Wireframe/Normals/
                               Bounding Box or Close-Up + Profile + Reset View button clusters)
  ai-digital-footprint         [error] Blocks AI-giveaway identifiers (ai-generated, slop-card,
                               wrapper-box, anti-ui-slop) and AI generator <meta>/comments
  ai-obvious-comment           [warning] Flags redundant tutorial comments narrating the obvious
                               (e.g. "// Render main hero section", "<!-- Hero Section -->")
  lazy-ai-hero-slop            [warning] Flags template AI hero eyebrows ("GLOBAL ... INTELLIGENCE",
                               "COMMAND CENTER") paired with a 2x2 stat-card grid in the hero
  R13 HUD Overlap Risk         Warns on center-screen [data-3d-label]/[data-3d-hotspot] placement
  rigid-100vh                  Warns on 100vh/h-screen/min-h-screen ONLY when no dvh/svh/lvh
                               dynamic viewport unit exists in the same file
  toplayer-zindex-hack         Info on explicit z-index applied directly to <dialog> or [popover]
  svg-diagram-a11y             Warns on >= 200px <svg> diagrams lacking <title>, aria-label(ledby),
                               or aria-hidden="true" / role="presentation"

Options:
  --radius <px,px,...>     Allowed corner-radius scale in px (e.g. 0,2,4,8)
  --max-accents <n>        Max non-semantic accent hues before warning (default: 1)
  --strict-hues            Include semantic red/green/yellow in accent hue budget
  --allow-gradients        Allow gradients when recorded as a brand exception
  --allow-glass            Allow backdrop-blur/glass when recorded as an exception
  --allow-pills            Unlock capsule/pill geometry (auto-unlocked on .kt/.kts/.swift
                           Jetpack Compose / Material 3 and SwiftUI files; pass explicitly
                           for user requests, playful/social brands, or pill design systems)
  --allow-telemetry-data   Allow legitimate operational telemetry (GPS, live metrics,
                           aviation/maritime/logistics/medical/robotics/live sports)
                           while still catching fake placeholder slop (ID-0000, //)
  --strict-csp             Enterprise Offline-First CSP mode: flag external CDN scripts,
                           remote <spline-viewer> embeds, and remote font stylesheets
  --require-scrollbar      Require custom accessible 10-12px (11px) WebKit scrollbar +
                           Firefox scrollbar-width: thin inside @supports not selector(...)
  --manifest <path>        Optional JSON manifest with { files, evidence: { states } }
  --strict                 Equivalent to --fail-on warning
  --fail-on <mode>         error (default), warning, or never
  --json                   Output structured JSON
  --help, -h               Show this help`);
}

function parseArgs(argv) {
  const options = {
    json: false, failOn: 'error', radiusScale: [], allowGradients: false,
    allowGlass: false, allowPills: false, allowTelemetryData: false,
    strictCsp: false, requireScrollbar: false,
    maxAccents: 1, strictHues: false, evidence: {}, help: false,
  };
  const files = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--strict') options.failOn = 'warning';
    else if (arg === '--allow-gradients') options.allowGradients = true;
    else if (arg === '--allow-glass') options.allowGlass = true;
    else if (arg === '--allow-pills') options.allowPills = true;
    else if (arg === '--allow-telemetry-data') options.allowTelemetryData = true;
    else if (arg === '--strict-csp') options.strictCsp = true;
    else if (arg === '--require-scrollbar') options.requireScrollbar = true;
    else if (arg === '--strict-hues') options.strictHues = true;
    else if (arg === '--max-accents') options.maxAccents = Number.parseInt(argv[++index], 10);
    else if (arg === '--fail-on') options.failOn = argv[++index];
    else if (arg === '--radius') options.radiusScale = String(argv[++index] || '').split(',').map(Number).filter(Number.isFinite);
    else if (arg === '--manifest') {
      const loaded = readManifestFile(argv[++index]);
      files.push(...loaded.files);
      options.evidence = loaded.evidence;
    } else files.push(arg);
  }
  if (!['error', 'warning', 'never'].includes(options.failOn)) throw new Error('--fail-on must be error, warning or never.');
  return { options, files };
}

export function exitCodeFor(counts, failOn) {
  if (failOn === 'never') return 0;
  if (counts.errors) return 1;
  return failOn === 'warning' && counts.warnings ? 1 : 0;
}

function isMain() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

if (isMain()) {
  const { options, files } = parseArgs(process.argv.slice(2));
  if (options.help || !files.length) {
    printHelp();
    process.exitCode = options.help ? 0 : 1;
  } else {
    const result = countFinish(files, options);
    const code = exitCodeFor(result.counts, options.failOn);
    if (options.json) {
      console.log(JSON.stringify({ ...result, exitCode: code }, null, 2));
    } else {
      for (const item of result.findings) {
        console.log(`${item.file}:${item.line}:${item.column} [${item.severity}] ${item.rule}: ${item.message}`);
      }
      console.log(
        `files ${result.counts.scannedFiles} | errors ${result.counts.errors} | warnings ${result.counts.warnings} | infos ${result.counts.infos} ` +
        `| accents ${result.counts.nonSemanticAccentHues.length} (${result.counts.nonSemanticAccentHues.join(', ') || 'none'}) ` +
        `| greys ${result.counts.greyFamilies.join(', ') || 'none'} ` +
        `| radii ${result.counts.radii.join(', ') || 'none'}`
      );
    }
    process.exitCode = code;
  }
}
