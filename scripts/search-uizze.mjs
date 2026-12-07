#!/usr/bin/env node
// Free public UIZZE catalogue search, Domain-Relevance Soft-Ranker, Strict-Domain Fallback,
// Anti-Repetition History, Circuit-Breaker & Strict-HTTPS Asset Helper
// (v8.0.0-open-source — Modular Zero-Shortcut Suite).
// Zero account, token, or external dependencies required. 100% portable.
//
// Usage:
//   node search-uizze.mjs "<domain + archetype query>" [--platform web|ios]
//     [--type screen|app|flow] [--packs] [--limit 15] [--timeout 12000]
//     [--domain-keywords "<kw1,kw2,kw3>"] [--strict-domain]
//     [--history-file "<SKILL_DIR>/local-adaptations.md"]
//     [--exclude-slugs "<slug1,slug2>"] [--allow-generic-defaults]
//     [--screenshot-text] [--strict-csp] [--json]
//   node search-uizze.mjs --record-history "<SKILL_DIR>/local-adaptations.md"
//     --record-slugs "<slug1,slug2,slug3>" [--domain "<domain>"]
//   node search-uizze.mjs --download-dir ./artifacts/uizze-pack --urls "<url1>,<url2>,..." [--max-files 6]
//   node search-uizze.mjs --check-url "<https-url>" [--strict-csp]

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STRICT_HTTPS_ALLOWLIST = Object.freeze([
  { host: 'media.uizze.com', pathPrefix: '/', cdnFallback: false },
  { host: 'poly.pizza', pathPrefix: '/', cdnFallback: false },
  { host: 'kenney.nl', pathPrefix: '/', cdnFallback: false },
  { host: 'quaternius.com', pathPrefix: '/', cdnFallback: false },
  { host: '3d.si.edu', pathPrefix: '/', cdnFallback: false },
  { host: 'nasa3d.arc.nasa.gov', pathPrefix: '/', cdnFallback: false },
  { host: 'dl.polyhaven.org', pathPrefix: '/', cdnFallback: false },
  { host: 'prod.spline.design', pathPrefix: '/', cdnFallback: false },
  { host: 'sketchfab.com', pathPrefix: '/', cdnFallback: false },
  { host: 'unpkg.com', pathPrefix: '/', cdnFallback: true },
  { host: 'cdn.jsdelivr.net', pathPrefix: '/', cdnFallback: true },
]);

// Generic UIZZE homepage defaults that must not be recycled blindly on every project
// unless explicitly queried by brand name or unlocked via --allow-generic-defaults.
export const GENERIC_HOMEPAGE_DEFAULTS = Object.freeze([
  'apple',
  'linear',
  'stripe',
]);

const FALLBACK_SOURCES = Object.freeze([
  'Playwright MCP + scripts/extract-site-dna.mjs -> 3 real live websites in the exact requested sector (0% -> 100%)',
  'scripts/design-intel.mjs --from-palette "<extracted>" (preserves 1:1 site colors & OKLCH tokens)',
  'Playwright MCP -> Awwwards / Godly.website / Codrops / 21st.dev',
  'Playwright MCP -> Material 3 / Apple Design Awards (Native Android/iOS)',
  'Local Figma MCP (optional free local grounding)',
]);

export function isAllowedAssetUrl(rawUrl, { strictCsp = false } = {}) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.port !== '' || parsed.username || parsed.password) return false;
    if (strictCsp) return false;
    const host = parsed.hostname.toLowerCase();
    return STRICT_HTTPS_ALLOWLIST.some(
      (entry) => host === entry.host && parsed.pathname.startsWith(entry.pathPrefix),
    );
  } catch {
    return false;
  }
}

export function slugifyName(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeSlug(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/[^/]+\/(?:packs|apps|screens)\//i, '')
    .replace(/[?#].*$/, '')
    .replace(/^\/+|\/+$/g, '');
}

export function extractCandidateSlugs(item, slug = '') {
  const candidates = new Set();
  for (const raw of [slug, item?.slug, item?.id, item?.appId]) {
    const clean = normalizeSlug(raw);
    if (clean) candidates.add(clean);
  }
  for (const label of [item?.title, item?.appName]) {
    const clean = slugifyName(label);
    if (clean) candidates.add(clean);
  }
  if (typeof item?.imageUrl === 'string') {
    const m = item.imageUrl.match(/\/web-captures\/([a-z0-9-]+)\//i);
    if (m && m[1] && !/^athena-v\d+-/i.test(m[1])) {
      candidates.add(m[1].toLowerCase());
    }
  }
  return [...candidates];
}

export function isGenericDefaultItem(item, query = '') {
  const q = String(query || '').toLowerCase();
  const title = String(item.title || item.appName || '').trim().toLowerCase();
  const slug = normalizeSlug(item.slug || item.id || item.packUrl || '');
  return GENERIC_HOMEPAGE_DEFAULTS.some((brand) => {
    const brandRe = new RegExp(`\\b${brand}\\b`, 'i');
    if (brandRe.test(q)) return false;
    return title === brand || title.startsWith(`${brand} `) || slug === brand || slug.startsWith(`${brand}-`);
  });
}

export async function readUsedPackHistory(historyPath) {
  if (!historyPath) return new Set();
  try {
    const text = await readFile(resolve(historyPath), 'utf8');
    const found = new Set();
    for (const m of text.matchAll(/https?:\/\/uizze\.com\/packs\/([A-Za-z0-9._-]+)/gi)) {
      found.add(m[1].toLowerCase());
    }
    for (const m of text.matchAll(/\bslugs?\s*:\s*([A-Za-z0-9._,\s-]+)/gi)) {
      for (const token of m[1].split(',')) {
        const clean = normalizeSlug(token);
        if (clean) found.add(clean);
      }
    }
    return found;
  } catch {
    return new Set();
  }
}

export async function recordUsedPackHistory(historyPath, slugs, domain = '') {
  const absPath = resolve(historyPath);
  const cleanSlugs = [...new Set(slugs.map(normalizeSlug).filter(Boolean))];
  if (!cleanSlugs.length) {
    throw new Error('Provide at least one non-empty Pack slug via --record-slugs.');
  }
  await mkdir(dirname(absPath), { recursive: true });
  let existing = '';
  try {
    existing = await readFile(absPath, 'utf8');
  } catch {
    existing = '# Local Reference Adaptations & UIZZE Anti-Repetition History\n';
  }
  const sectionHeading = '## UIZZE Recently Used Packs (Anti-Repetition History)';
  const dateIso = new Date().toISOString().slice(0, 10);
  const domainLabel = domain ? ` (${domain.trim()})` : '';
  const urls = cleanSlugs.map((s) => `https://uizze.com/packs/${s}`).join(', ');
  const entry = `- ${dateIso}${domainLabel} — slugs: ${cleanSlugs.join(', ')} | packs: ${urls}\n`;

  let next = existing;
  if (!next.endsWith('\n')) next += '\n';
  if (!next.includes(sectionHeading)) {
    next += `\n${sectionHeading}\n\n`;
  }
  next += entry;
  await writeFile(absPath, next, 'utf8');
  return { historyFile: absPath, recordedSlugs: cleanSlugs, date: dateIso, domain: domain.trim() || null };
}

export function parseDomainKeywords(raw) {
  const list = Array.isArray(raw)
    ? raw.flatMap((v) => String(v || '').split(','))
    : String(raw || '').split(',');
  return [...new Set(list.map((k) => k.trim().toLowerCase()).filter(Boolean))];
}

export function stemKeyword(raw) {
  const kw = String(raw || '').trim().toLowerCase();
  if (kw.length < 4) return kw;
  if (kw.endsWith('ies') && kw.length >= 6) return `${kw.slice(0, -3)}y`;
  if (kw.endsWith('ing') && kw.length >= 7) return kw.slice(0, -3);
  if (kw.endsWith('tion') && kw.length >= 8) return kw.slice(0, -4);
  if (kw.endsWith('es') && kw.length >= 6 && /(?:ch|sh|x|z|s)es$/.test(kw)) return kw.slice(0, -2);
  if (kw.endsWith('ed') && kw.length >= 6) return kw.slice(0, -2);
  if (kw.endsWith('s') && kw.length >= 5 && !kw.endsWith('ss')) return kw.slice(0, -1);
  return kw;
}

export function computeDomainRelevance(item, rawKeywords) {
  const keywords = parseDomainKeywords(rawKeywords);
  if (!keywords.length) {
    return { domainMatchCount: 0, matchedDomainKeywords: [], offDomain: false };
  }
  const haystack = [
    item?.title || '',
    item?.subtitle || '',
    item?.category || '',
    ...(Array.isArray(item?.styleTags) ? item.styleTags : []),
  ].join(' ').toLowerCase();
  const compactHaystack = haystack.replace(/[-_]+/g, '');
  const matched = [];
  for (const kw of keywords) {
    let hit = false;
    if (kw.length <= 3) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      hit = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(haystack);
    } else {
      const compactKw = kw.replace(/[-_]+/g, '');
      const stem = stemKeyword(kw);
      hit = haystack.includes(kw)
        || (compactKw.length >= 4 && compactHaystack.includes(compactKw))
        || (stem.length >= 4 && haystack.includes(stem));
    }
    if (hit) matched.push(kw);
  }
  return {
    domainMatchCount: matched.length,
    matchedDomainKeywords: matched,
    offDomain: matched.length === 0,
  };
}

export function evaluateStrictDomainFallback(results, rawKeywords, { strictDomain = false } = {}) {
  const domainKeywords = parseDomainKeywords(rawKeywords);
  const domainRelevantCount = results.filter((r) => !r.offDomain).length;
  const verticalFallbackRequired = Boolean(strictDomain && domainKeywords.length > 0 && domainRelevantCount < 3);
  const fallbackRequired = results.length === 0 || verticalFallbackRequired;
  const directive = verticalFallbackRequired
    ? `STRICT-DOMAIN VERTICAL FALLBACK TRIGGERED (${domainRelevantCount}/3 relevant UIZZE Packs for [${domainKeywords.join(', ')}]): Do NOT pad with off-domain UIZZE Packs. Switch immediately to inspecting 3 real live websites in the requested sector via Playwright MCP + scripts/extract-site-dna.mjs (node "<SKILL_DIR>/scripts/extract-site-dna.mjs" --print-extractor), then pass extracted colors to scripts/design-intel.mjs --from-palette.`
    : null;
  const circuitBreakerReason = verticalFallbackRequired
    ? `Strict-domain guard: only ${domainRelevantCount}/3 UIZZE Packs matched --domain-keywords (${domainKeywords.join(', ')}); skipping off-domain Packs.`
    : (results.length === 0
      ? 'No matching UIZZE catalogue entries (possible specialist niche such as Medical HMI, Avionics, Robotics, or TUI)'
      : null);
  return {
    domainKeywords,
    domainRelevantCount,
    verticalFallbackRequired,
    fallbackRequired,
    circuitBreakerReason,
    directive,
  };
}

function buildFallbackPayload(query, reason) {
  return {
    query,
    count: 0,
    domainRelevantCount: 0,
    results: [],
    fallbackRequired: true,
    verticalFallbackRequired: true,
    circuitBreakerReason: reason,
    fallbackSources: FALLBACK_SOURCES,
    directive:
      'CIRCUIT-BREAKER FALLBACK TRIGGERED (Zero Deadlock): Log this reason transparently and inspect 3 real live websites in the requested sector via Playwright MCP + scripts/extract-site-dna.mjs, then synthesize tokens via scripts/design-intel.mjs --from-palette (or Awwwards / Godly.website / Codrops / 21st.dev / Material 3 / Apple Design Awards / local Figma MCP).',
  };
}

function printHelp() {
  console.log(`Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
Usage:
  node search-uizze.mjs "<domain + archetype query>" [options]
  node search-uizze.mjs --record-history "<SKILL_DIR>/local-adaptations.md" --record-slugs "<s1,s2,s3>" [--domain "<domain>"]
  node search-uizze.mjs --download-dir <dir> --urls "<allowlisted-https-url-1>,<url-2>,..."
  node search-uizze.mjs --check-url "<https-url>"

Options:
  --platform <web|ios>        Filter by platform (omit for both)
  --type <screen|app|flow>    Result type (default: screen)
  --packs                     Shortcut for --type app (defaults --limit to 15 when omitted;
                              returns full-site UIZZE Pack URLs for PLAN 1 HARD GATE 1)
  --limit <1..30>             Max search results (default: 15 with --packs, 6 otherwise)
  --timeout <ms>              Circuit-breaker fetch timeout in ms (default: 12000)
  --domain-keywords <csv>     Comma-separated English domain keywords/synonyms aligned with
                              UIZZE tags; marks 0-match results as offDomain ([OFF-DOMAIN (skip)])
                              and soft-ranks them to the bottom without ever zeroing results
  --strict-domain             Pair with --domain-keywords: when domainRelevantCount < 3, sets
                              fallbackRequired=true and verticalFallbackRequired=true so the
                              agent pivots immediately to 3 real sector sites via extract-site-dna.mjs
  --history-file <path>       Read recently used Pack slugs from <SKILL_DIR>/local-adaptations.md
                              to avoid repeating the same 3 sites in consecutive sessions
  --exclude-slugs <csv>       Comma-separated Pack slugs/IDs/URLs to deprioritize/exclude
  --allow-generic-defaults    Allow generic homepage Packs (Apple, Linear, Stripe) without warning
  --record-history <path>     Append chosen Pack slugs to <SKILL_DIR>/local-adaptations.md
  --record-slugs <csv>        Comma-separated Pack slugs/IDs/URLs used with --record-history
  --domain <label>            Optional domain label stored alongside --record-history
  --screenshot-text           Search exact visible copy in screenshots
  --download-dir <dir>        Download allowlisted HTTPS images/assets locally
  --urls <csv-urls>           Comma-separated HTTPS URLs for --download-dir
  --max-files <1..12>         Smart Vision Budget cap for --download-dir (default: 6; 2-3/site across 3 sites)
  --check-url <url>           Validate a URL against the 11-domain Strict HTTPS Allowlist
                              (Khronos demo repo excluded; blocks all remote URLs under --strict-csp)
  --strict-csp                Enterprise Offline-First mode: skip external fetches and
                              block remote CDN URLs (unpkg.com, cdn.jsdelivr.net, etc.)
  --json                      Print raw structured JSON
  --help, -h                  Show this help`);
}

function parseArgs(argv) {
  const opts = {
    query: '',
    platform: '',
    type: 'screen',
    packs: false,
    limit: null,
    timeoutMs: 12000,
    maxFiles: 6,
    historyFile: '',
    excludeSlugs: [],
    allowGenericDefaults: false,
    recordHistory: '',
    recordSlugs: [],
    domain: '',
    domainKeywords: [],
    strictDomain: false,
    screenshotText: false,
    strictCsp: false,
    downloadDir: '',
    checkUrl: '',
    urls: [],
    json: false,
    help: false,
  };
  const queryParts = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--screenshot-text') opts.screenshotText = true;
    else if (arg === '--strict-csp') opts.strictCsp = true;
    else if (arg === '--strict-domain') opts.strictDomain = true;
    else if (arg === '--allow-generic-defaults') opts.allowGenericDefaults = true;
    else if (arg === '--packs') { opts.packs = true; opts.type = 'app'; }
    else if (arg === '--platform') opts.platform = String(argv[++i] || '').toLowerCase();
    else if (arg === '--type') opts.type = String(argv[++i] || 'screen').toLowerCase();
    else if (arg === '--limit') opts.limit = Math.max(1, Math.min(30, Number.parseInt(argv[++i], 10) || 15));
    else if (arg === '--timeout') opts.timeoutMs = Math.max(1000, Math.min(30000, Number.parseInt(argv[++i], 10) || 12000));
    else if (arg === '--max-files') opts.maxFiles = Math.max(1, Math.min(12, Number.parseInt(argv[++i], 10) || 6));
    else if (arg === '--history-file') opts.historyFile = String(argv[++i] || '').trim();
    else if (arg === '--record-history') opts.recordHistory = String(argv[++i] || '').trim();
    else if (arg === '--domain') opts.domain = String(argv[++i] || '').trim();
    else if (arg === '--domain-keywords') {
      opts.domainKeywords.push(...parseDomainKeywords(argv[++i]));
    } else if (arg === '--exclude-slugs') {
      const raw = String(argv[++i] || '');
      opts.excludeSlugs.push(...raw.split(',').map(normalizeSlug).filter(Boolean));
    } else if (arg === '--record-slugs') {
      const raw = String(argv[++i] || '');
      opts.recordSlugs.push(...raw.split(',').map(normalizeSlug).filter(Boolean));
    } else if (arg === '--download-dir') opts.downloadDir = String(argv[++i] || '').trim();
    else if (arg === '--check-url') opts.checkUrl = String(argv[++i] || '').trim();
    else if (arg === '--urls') {
      const raw = String(argv[++i] || '');
      opts.urls.push(...raw.split(',').map((u) => u.trim()).filter(Boolean));
    } else queryParts.push(arg);
  }
  opts.limit = opts.limit ?? (opts.packs ? 15 : 6);
  opts.query = queryParts.join(' ').trim();
  return opts;
}

function canonicalLink(item) {
  if (item.type === 'screen' && item.id) return `https://uizze.com/screens/${item.id}`;
  if (item.type === 'flow' && item.appId && item.id) return `https://uizze.com/apps/${item.appId}?journey=${item.id}`;
  if (item.id) return `https://uizze.com/apps/${item.id}`;
  return 'https://uizze.com/';
}

function packLink(item) {
  const slugOrId = item.slug || (item.type === 'app' ? item.id : item.appId);
  if (slugOrId) return `https://uizze.com/packs/${slugOrId}`;
  return null;
}

function extractScreenCount(item) {
  for (const key of ['screenCount', 'screensCount', 'viewCount', 'viewsCount', 'sectionCount', 'totalScreens']) {
    const val = item?.[key];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) return val;
  }
  if (Array.isArray(item?.screens) && item.screens.length > 0) return item.screens.length;
  return null;
}

function deriveStyleTags(item) {
  const tags = new Set();
  for (const key of ['styleTags', 'tags', 'styles', 'keywords']) {
    const val = item?.[key];
    if (Array.isArray(val)) {
      for (const t of val) if (typeof t === 'string' && t.trim()) tags.add(t.trim().toLowerCase());
    } else if (typeof val === 'string' && val.trim()) {
      for (const t of val.split(/[,;|]/)) if (t.trim()) tags.add(t.trim().toLowerCase());
    }
  }
  if (item.platform) tags.add(String(item.platform).trim().toLowerCase());
  if (item.category) {
    for (const part of String(item.category).split(/[,&/]|\band\b/i)) {
      const clean = part.trim().toLowerCase();
      if (clean.length >= 2) tags.add(clean);
    }
  }
  const combined = `${item.subtitle || ''} ${item.category || ''}`.toLowerCase();
  const styleHints = [
    'minimal', 'editorial', 'dark', 'light', 'dashboard', 'analytics', 'saas', 'fintech',
    'ecommerce', 'luxury', 'portfolio', '3d', 'brutalist', 'mobile', 'native', 'studio',
    'developer', 'workspace', 'landing', 'admin', 'commerce', 'banking', 'ai', 'crypto',
    'aerospace', 'telemetry', 'architecture', 'watch', 'cyberpunk', 'hud',
  ];
  for (const hint of styleHints) {
    if (new RegExp(`\\b${hint}\\b`, 'i').test(combined)) tags.add(hint);
  }
  return [...tags];
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { 'User-Agent': 'anti-ui-slop/8.0.0' },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function searchUizze(opts) {
  if (opts.strictCsp) {
    return buildFallbackPayload(
      opts.query,
      '--strict-csp Offline-First mode active (external UIZZE network calls skipped by policy)',
    );
  }

  const timeoutMs = opts.timeoutMs || 12000;
  const effectiveLimit = opts.limit || (opts.packs ? 15 : 6);
  const params = new URLSearchParams({ q: opts.query, type: opts.type || 'screen', limit: String(effectiveLimit) });
  if (opts.platform === 'web' || opts.platform === 'ios') params.set('filter', opts.platform);
  if (opts.screenshotText) params.set('searchMode', 'screenshotText');
  const url = `https://uizze.com/api/search?${params.toString()}`;

  const excludedSet = new Set((opts.excludeSlugs || []).map(normalizeSlug).filter(Boolean));
  if (opts.historyFile) {
    const historical = await readUsedPackHistory(opts.historyFile);
    for (const s of historical) excludedSet.add(s);
  }

  let res;
  try {
    res = await fetchWithTimeout(url, timeoutMs);
  } catch (err) {
    const reason = err?.name === 'AbortError'
      ? `UIZZE timed out after ${timeoutMs}ms`
      : `UIZZE unreachable (${err?.message || 'network error'})`;
    return buildFallbackPayload(opts.query, reason);
  }

  if (res.status === 429 || res.status === 403 || res.status >= 500 || !res.ok) {
    return buildFallbackPayload(opts.query, `UIZZE returned HTTP ${res.status} (rate-limit / anti-bot / service error)`);
  }

  let data;
  try {
    data = await res.json();
  } catch {
    return buildFallbackPayload(opts.query, 'UIZZE returned non-JSON payload (possible HTML challenge or maintenance page)');
  }

  const domainKeywords = parseDomainKeywords(opts.domainKeywords);
  const rawResults = Array.isArray(data?.results) ? data.results.map((item) => {
    const packUrl = packLink(item);
    const slug = normalizeSlug(item.slug || item.id || item.appId || packUrl || '');
    const brandSlug = slugifyName(item.appName || item.title || '') || slug;
    const candidateSlugs = extractCandidateSlugs(item, slug);
    const genericDefault = !opts.allowGenericDefaults && isGenericDefaultItem({ ...item, slug: brandSlug, packUrl }, opts.query);
    const recentlyUsed = candidateSlugs.some((s) => excludedSet.has(s));
    const title = item.title || item.appName || '(untitled)';
    const subtitle = item.subtitle || '';
    const category = item.category || '';
    const styleTags = deriveStyleTags(item);
    const relevance = computeDomainRelevance({ title, subtitle, category, styleTags }, domainKeywords);
    return {
      id: item.id,
      slug,
      brandSlug,
      appId: item.appId || (item.type === 'app' ? item.id : null),
      appName: item.appName || item.title || '(untitled)',
      type: item.type,
      title,
      subtitle,
      platform: item.platform || '',
      category,
      screenCount: extractScreenCount(item),
      styleTags,
      source: item.source || '',
      kind: item.kind || '',
      canonicalUrl: canonicalLink(item),
      packUrl,
      imageUrl: typeof item.imageUrl === 'string' && isAllowedAssetUrl(item.imageUrl) ? item.imageUrl : null,
      reason: item.reason || '',
      isGenericDefault: genericDefault,
      recentlyUsed,
      domainMatchCount: relevance.domainMatchCount,
      matchedDomainKeywords: relevance.matchedDomainKeywords,
      offDomain: relevance.offDomain,
    };
  }) : [];

  // Safe soft-ranking: demote off-domain, recently-used, and generic homepage defaults to the bottom
  // without ever dropping/zeroing out the results array on a lexical mismatch.
  const results = [...rawResults].sort((a, b) => {
    const penalty = (x) => (x.offDomain ? 4 : 0) + (x.recentlyUsed ? 2 : 0) + (x.isGenericDefault ? 1 : 0);
    const diff = penalty(a) - penalty(b);
    if (diff !== 0) return diff;
    if (domainKeywords.length > 0 && b.domainMatchCount !== a.domainMatchCount) {
      return b.domainMatchCount - a.domainMatchCount;
    }
    return 0;
  });

  const fallbackEval = evaluateStrictDomainFallback(results, domainKeywords, {
    strictDomain: Boolean(opts.strictDomain),
  });
  const freshCount = results.filter((r) => !r.offDomain && !r.recentlyUsed && !r.isGenericDefault).length;

  return {
    query: opts.query,
    url,
    count: results.length,
    domainKeywords: fallbackEval.domainKeywords,
    domainRelevantCount: fallbackEval.domainRelevantCount,
    freshDomainRelevantCount: freshCount,
    excludedHistoryCount: excludedSet.size,
    strictDomain: Boolean(opts.strictDomain),
    fallbackRequired: fallbackEval.fallbackRequired,
    verticalFallbackRequired: fallbackEval.verticalFallbackRequired,
    ...(fallbackEval.fallbackRequired
      ? {
          circuitBreakerReason: fallbackEval.circuitBreakerReason,
          fallbackSources: FALLBACK_SOURCES,
          ...(fallbackEval.directive ? { directive: fallbackEval.directive } : {}),
        }
      : {}),
    results,
  };
}

export async function downloadPackMedia(urls, outDir, opts = {}) {
  if (opts.strictCsp) {
    throw new Error('Blocked by --strict-csp Offline-First policy: remote asset downloads are disabled.');
  }
  const maxFiles = Math.max(1, Math.min(12, opts.maxFiles || 6));
  const timeoutMs = opts.timeoutMs || 12000;
  const deduped = [...new Set(urls)];
  const rejected = deduped.filter((u) => !isAllowedAssetUrl(u));
  const safeUrls = deduped.filter((u) => isAllowedAssetUrl(u)).slice(0, maxFiles);
  if (!safeUrls.length) {
    throw new Error('No allowlisted HTTPS URLs supplied to --urls (check STRICT_HTTPS_ALLOWLIST via --check-url).');
  }
  const absOut = resolve(outDir);
  await mkdir(absOut, { recursive: true });
  const saved = [];
  for (let i = 0; i < safeUrls.length; i += 1) {
    const mediaUrl = safeUrls[i];
    try {
      const res = await fetchWithTimeout(mediaUrl, timeoutMs);
      if (!res.ok) {
        saved.push({ index: i + 1, url: mediaUrl, ok: false, error: `HTTP ${res.status}` });
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const parsed = new URL(mediaUrl);
      const ext = extname(parsed.pathname) || '.webp';
      const fileName = `pack-screen-${String(i + 1).padStart(2, '0')}${ext}`;
      const filePath = join(absOut, fileName);
      await writeFile(filePath, buf);
      saved.push({ index: i + 1, url: mediaUrl, file: filePath, bytes: buf.length, ok: buf.length > 0 });
    } catch (err) {
      saved.push({ index: i + 1, url: mediaUrl, ok: false, error: err?.name === 'AbortError' ? `Timeout ${timeoutMs}ms` : (err?.message || 'fetch error') });
    }
  }
  const okCount = saved.filter((s) => s.ok).length;
  return {
    outDir: absOut,
    smartVisionCap: maxFiles,
    totalRequested: deduped.length,
    rejectedUrls: rejected,
    total: safeUrls.length,
    downloaded: okCount,
    failed: safeUrls.length - okCount,
    files: saved,
  };
}

function isMain() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

if (isMain()) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.query && !opts.downloadDir && !opts.checkUrl && !opts.recordHistory)) {
    printHelp();
    process.exitCode = opts.help ? 0 : 1;
  } else if (opts.recordHistory) {
    recordUsedPackHistory(opts.recordHistory, opts.recordSlugs, opts.domain)
      .then((res) => {
        console.log(opts.json ? JSON.stringify(res, null, 2) : `Recorded ${res.recordedSlugs.length} UIZZE Pack slug(s) in ${res.historyFile}: ${res.recordedSlugs.join(', ')}`);
      })
      .catch((err) => {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
      });
  } else if (opts.checkUrl) {
    const allowed = isAllowedAssetUrl(opts.checkUrl, { strictCsp: opts.strictCsp });
    const reason = opts.strictCsp
      ? 'blocked by --strict-csp Offline-First policy (bundle locally instead of external CDN/URLs)'
      : (allowed ? 'matches 11-domain Strict HTTPS Allowlist' : 'not on 11-domain Strict HTTPS Allowlist (Khronos demo repo banned) or non-HTTPS');
    const payload = {
      url: opts.checkUrl,
      strictCsp: opts.strictCsp,
      allowed,
      reason,
      allowlist: opts.strictCsp
        ? []
        : STRICT_HTTPS_ALLOWLIST.map((e) => (e.pathPrefix === '/' ? e.host : `${e.host}${e.pathPrefix}`)),
    };
    console.log(opts.json ? JSON.stringify(payload, null, 2) : `${allowed ? 'ALLOWED' : 'BLOCKED'}: ${opts.checkUrl} (${reason})`);
    process.exitCode = allowed ? 0 : 2;
  } else if (opts.downloadDir) {
    downloadPackMedia(opts.urls, opts.downloadDir, opts)
      .then((summary) => {
        if (opts.json) {
          console.log(JSON.stringify(summary, null, 2));
        } else {
          console.log(`Downloaded ${summary.downloaded}/${summary.total} allowlisted HD images (Smart Vision cap: ${summary.smartVisionCap}) to ${summary.outDir}`);
          if (summary.rejectedUrls.length) {
            console.log(`  Rejected non-allowlisted URLs (${summary.rejectedUrls.length}): ${summary.rejectedUrls.join(', ')}`);
          }
          for (const f of summary.files) {
            console.log(`  [${String(f.index).padStart(2, '0')}] ${f.ok ? `OK (${f.bytes} bytes) -> ${f.file}` : `FAILED (${f.error}) -> ${f.url}`}`);
          }
        }
        if (summary.failed > 0 && summary.downloaded === 0) process.exitCode = 1;
      })
      .catch((err) => {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
      });
  } else {
    searchUizze(opts)
      .then((output) => {
        if (opts.json) {
          console.log(JSON.stringify(output, null, 2));
        } else if (output.fallbackRequired && !output.results.length) {
          console.log(`CIRCUIT-BREAKER FALLBACK (${output.circuitBreakerReason})`);
          console.log('Proceed directly to PLAN 2 with zero deadlock using:');
          for (const src of output.fallbackSources || FALLBACK_SOURCES) {
            console.log(`  - ${src}`);
          }
        } else {
          for (const [idx, r] of output.results.entries()) {
            const screenInfo = r.screenCount !== null ? `${r.screenCount} screens` : 'count resolved on Pack load in Playwright';
            const flags = [
              r.offDomain ? 'OFF-DOMAIN (skip)' : '',
              r.recentlyUsed ? 'RECENTLY-USED (avoid repeating)' : '',
              r.isGenericDefault ? 'GENERIC-HOMEPAGE-DEFAULT (prefer domain-specific)' : '',
            ].filter(Boolean);
            const flagSuffix = flags.length ? ` ${flags.map((f) => `[${f}]`).join(' ')}` : '';
            console.log(`${idx + 1}. [${r.platform || '?'} ${r.type}] ${r.title}${r.subtitle ? ` — ${r.subtitle}` : ''}${flagSuffix}`);
            console.log(`   Link: ${r.canonicalUrl}${r.category ? ` | Category: ${r.category}` : ''} | Screens: ${screenInfo}`);
            if (r.packUrl) console.log(`   Full-Site Pack (Playwright Smart-Vision Inspect): ${r.packUrl}`);
            if (r.styleTags.length) console.log(`   Style Tags: ${r.styleTags.join(', ')}`);
            if (r.imageUrl) console.log(`   Preview: ${r.imageUrl}`);
          }
          if (output.verticalFallbackRequired) {
            console.log(`\nSTRICT-DOMAIN VERTICAL FALLBACK REQUIRED (${output.circuitBreakerReason})`);
            if (output.directive) console.log(output.directive);
            for (const src of output.fallbackSources || FALLBACK_SOURCES) {
              console.log(`  - ${src}`);
            }
          } else if (output.results.some((r) => r.packUrl)) {
            console.log('\nPLAN 1 HARD GATE 1 (v8.0.0): (1) Always operate on uizze.com in public zero-login mode (never prompt the user to sign in to UIZZE); (2) Pick 3 fresh, domain-relevant Packs (skip [OFF-DOMAIN (skip)], Apple/Linear/Stripe defaults, and recently used slugs; if domainRelevantCount < 3 under --strict-domain, pivot immediately to 3 real live sector sites via scripts/extract-site-dna.mjs) and record chosen slugs via --record-history "<SKILL_DIR>/local-adaptations.md"; (3) For EACH Pack, extract right-sidebar COLORS/TYPE/GEOMETRY + domain ↗ link, scroll the Pack gallery 0%->100% skipping UIZZE chrome, and open each real linked website (domain ↗) in a new Playwright tab running scripts/extract-site-dna.mjs (using REA MCP if available, else Playwright MCP); (4) Feed extracted exact colors into scripts/design-intel.mjs --from-palette.');
          }
        }
      })
      .catch((err) => {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
      });
  }
}
