#!/usr/bin/env node
/**
 * Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
 * Studio Design Intelligence & Perceptual OKLCH Color Engine
 *
 * Offline zero-dependency BM25 multi-domain reasoning CLI that synthesizes a complete
 * Studio-Grade Design Contract blueprint BEFORE coding:
 *  - Exact --from-palette "<bg,surface,ink,muted,accent[,accentInk]>" mode preserving
 *    extracted site/UIZZE colors 1:1 with OKLCH surface ladders & lightness-only WCAG guards
 *  - Domain reasoning + 5 Distinct Stylistic Archetypes (Anti-Monoculture)
 *  - 60-30-10 OKLCH perceptual color system + 5-step chroma-tinted surface elevation
 *    ladder (--surface-0 .. --surface-4) + mathematically verified WCAG 2.1 contrast
 *    ratios (including >= 3:1 ergonomic scrollbar thumb contrast)
 *  - Cross-browser 11px (10px-12px) WebKit + Firefox thin custom CSS scrollbar tokens
 *  - Multilingual-safe typography (1.04-1.10 leading default for IT/DE/FR/ES/multi;
 *    0.95 reserved strictly for short English display headlines via --lang en)
 *  - Brand-adaptive geometry (--allow-pills for Native Android/iOS & playful brands)
 *  - Context-aware telemetry allowance (--allow-telemetry-data) & Enterprise --strict-csp
 *  - Reversible multi-phone fluid container tokens (5.4" 360px -> 6.9" 440px -> Desktop)
 *
 * Usage:
 *   node scripts/design-intel.mjs "<product, industry, mood, motion keywords>" [options]
 *   node scripts/design-intel.mjs "<domain>" --from-palette "<bg,surface,ink,muted,accent[,accentInk]>"
 */

import process from 'node:process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Perceptual Color Science: Hex <-> Linear RGB <-> OKLCH + WCAG 2.1 Contrast
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clampByte(r), clampByte(g), clampByte(b)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v) {
  const c = Math.max(0, Math.min(1, v));
  return (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255;
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Number(ratio.toFixed(2));
}

export function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return {
    L: Number(L.toFixed(4)),
    C: Number(C.toFixed(4)),
    H: Number((C < 0.0005 ? 0 : H).toFixed(1)),
    css: `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${(C < 0.0005 ? 0 : H).toFixed(1)})`,
  };
}

function mixHex(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA).map(srgbToLinear);
  const [r2, g2, b2] = hexToRgb(hexB).map(srgbToLinear);
  return rgbToHex(
    linearToSrgb(r1 + (r2 - r1) * t),
    linearToSrgb(g1 + (g2 - g1) * t),
    linearToSrgb(b1 + (b2 - b1) * t)
  );
}

export function normalizeHex(raw) {
  const s = String(raw || '').trim();
  const m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return `#${h.toUpperCase()}`;
}

function oklchToLinearRgb(L, C, H) {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function inSrgbGamut(rgb) {
  return rgb[0] >= -0.0005 && rgb[0] <= 1.0005
    && rgb[1] >= -0.0005 && rgb[1] <= 1.0005
    && rgb[2] >= -0.0005 && rgb[2] <= 1.0005;
}

export function oklchToHex(L, C, H) {
  const clampedL = Math.max(0, Math.min(1, L));
  const clampedC = Math.max(0, C);
  let rgb = oklchToLinearRgb(clampedL, clampedC, H);
  if (!inSrgbGamut(rgb) && clampedC > 0) {
    let lo = 0;
    let hi = clampedC;
    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) / 2;
      const cand = oklchToLinearRgb(clampedL, mid, H);
      if (inSrgbGamut(cand)) {
        lo = mid;
        rgb = cand;
      } else {
        hi = mid;
      }
    }
  }
  return rgbToHex(linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2]));
}

/**
 * Adjusts ONLY OKLCH lightness (preserving exact hue H) to reach >= minRatio against againstHex.
 * Returns originalHex untouched when it already satisfies minRatio.
 */
export function adjustOklchLightnessOnly(originalHex, againstHex, minRatio, isDarkBg) {
  const currentRatio = contrastRatio(originalHex, againstHex);
  if (currentRatio >= minRatio) {
    return {
      hex: originalHex,
      adjusted: false,
      originalContrast: currentRatio,
      adjustedContrast: currentRatio,
    };
  }
  const orig = hexToOklch(originalHex);
  const bgL = hexToOklch(againstHex).L;
  const goLighter = isDarkBg ?? (bgL < 0.55);

  const searchDir = (lighter) => {
    const endL = lighter ? 0.99 : 0.02;
    const endHex = oklchToHex(endL, orig.C, orig.H);
    if (contrastRatio(endHex, againstHex) < minRatio) {
      return { reached: false, hex: endHex, ratio: contrastRatio(endHex, againstHex) };
    }
    let lo = orig.L;
    let hi = endL;
    let bestHex = endHex;
    let bestRatio = contrastRatio(endHex, againstHex);
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      const cand = oklchToHex(mid, orig.C, orig.H);
      const r = contrastRatio(cand, againstHex);
      if (r >= minRatio) {
        bestHex = cand;
        bestRatio = r;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return { reached: true, hex: bestHex, ratio: bestRatio };
  };

  let res = searchDir(goLighter);
  if (!res.reached) {
    const alt = searchDir(!goLighter);
    if (alt.ratio > res.ratio) res = alt;
  }
  return {
    hex: res.hex,
    adjusted: res.hex !== originalHex,
    originalContrast: currentRatio,
    adjustedContrast: res.ratio,
    huePreserved: orig.H,
  };
}

export function buildPaletteFromExtracted(rawPaletteStr) {
  const parts = String(rawPaletteStr || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 5 || parts.length > 6) {
    throw new Error('--from-palette expects 5 or 6 comma-separated hex colors: "<bg,surface,ink,muted,accent[,accentInk]>"');
  }
  const normalized = parts.map(normalizeHex);
  if (normalized.some((h) => !h)) {
    throw new Error(`--from-palette contains an invalid hex color in "${rawPaletteStr}". Use #RRGGBB or #RGB values.`);
  }
  const [bg, surface, ink, origMuted, accent, explicitAccentInk] = normalized;
  const isDark = hexToOklch(bg).L < 0.55;
  const mode = isDark ? 'dark' : 'light';

  // Auto-select accentInk by highest contrast if not explicitly supplied
  const darkInkCandidate = '#090A0D';
  const lightInkCandidate = '#F8F8F6';
  const accentInk = explicitAccentInk || (
    contrastRatio(darkInkCandidate, accent) >= contrastRatio(lightInkCandidate, accent)
      ? darkInkCandidate
      : lightInkCandidate
  );

  // Derive structural border & scrollbar tokens coherently from extracted colors
  const border = mixHex(surface, ink, isDark ? 0.16 : 0.18);
  const scrollTrack = mixHex(bg, surface, 0.55);
  const origScrollThumb = mixHex(surface, ink, isDark ? 0.22 : 0.78);

  const adjustments = [];

  // Never touch extracted bg, surface, ink, or accent!
  // Only adjust muted (< 4.5:1) or scrollThumb (< 3.0:1) lightness while preserving exact hue.
  const mutedCheck = adjustOklchLightnessOnly(origMuted, bg, 4.5, isDark);
  if (mutedCheck.adjusted) {
    adjustments.push({
      token: 'muted',
      originalHex: origMuted,
      adjustedHex: mutedCheck.hex,
      originalContrast: mutedCheck.originalContrast,
      adjustedContrast: mutedCheck.adjustedContrast,
      minRequired: 4.5,
      huePreserved: mutedCheck.huePreserved,
      summary: `muted: ${origMuted} -> ${mutedCheck.hex} (${mutedCheck.originalContrast}:1 -> ${mutedCheck.adjustedContrast}:1, lightness-only, hue ${mutedCheck.huePreserved}° preserved)`,
    });
  }

  const thumbCheck = adjustOklchLightnessOnly(origScrollThumb, scrollTrack, 3.0, isDark);
  if (thumbCheck.adjusted) {
    adjustments.push({
      token: 'scrollThumb',
      originalHex: origScrollThumb,
      adjustedHex: thumbCheck.hex,
      originalContrast: thumbCheck.originalContrast,
      adjustedContrast: thumbCheck.adjustedContrast,
      minRequired: 3.0,
      huePreserved: thumbCheck.huePreserved,
      summary: `scrollThumb: ${origScrollThumb} -> ${thumbCheck.hex} (${thumbCheck.originalContrast}:1 -> ${thumbCheck.adjustedContrast}:1, lightness-only, hue ${thumbCheck.huePreserved}° preserved)`,
    });
  }

  const scrollThumbHover = contrastRatio(accent, scrollTrack) >= 3.0 ? accent : ink;

  const rawPalette = {
    id: 'extracted-from-palette',
    name: 'Extracted Site DNA Palette (1:1 Preserved)',
    keywords: 'extracted custom exact palette',
    source: 'extracted-from-palette',
    mode,
    bg,
    surface,
    ink,
    muted: mutedCheck.hex,
    border,
    accent,
    accentInk,
    chapterAltBg: ink,
    chapterAltInk: bg,
    scrollTrack,
    scrollThumb: thumbCheck.hex,
    scrollThumbHover,
    exactPreserved: adjustments.length === 0,
    extractedInput: {
      bg,
      surface,
      ink,
      muted: origMuted,
      accent,
      accentInk: explicitAccentInk || `${accentInk} (auto)`,
    },
    adjustments,
  };

  return enrichPalette(rawPalette);
}

function enrichPalette(p) {
  const isDark = p.mode === 'dark';
  const surface0 = p.bg;
  const surface1 = p.surface;
  const surface2 = mixHex(p.surface, p.ink, isDark ? 0.05 : 0.04);
  const surface3 = mixHex(p.surface, p.ink, isDark ? 0.10 : 0.08);
  const surface4 = mixHex(p.surface, p.accent, isDark ? 0.14 : 0.09);
  const borderSubtle = mixHex(p.bg, p.border, 0.55);
  const borderStrong = p.border;
  const inkSecondary = mixHex(p.ink, p.muted, 0.45);
  const accentHover = mixHex(p.accent, isDark ? '#FFFFFF' : '#000000', 0.14);
  const accentWash = mixHex(p.bg, p.accent, isDark ? 0.16 : 0.11);

  const semantic = isDark
    ? { ok: '#49B675', warn: '#E0A23B', danger: '#E05A4F' }
    : { ok: '#1B7448', warn: '#9A6208', danger: '#B8332A' };

  const scrollThumbOnTrack = contrastRatio(p.scrollThumb, p.scrollTrack);
  const contrast = {
    inkOnBg: contrastRatio(p.ink, p.bg),
    inkSecondaryOnBg: contrastRatio(inkSecondary, p.bg),
    mutedOnBg: contrastRatio(p.muted, p.bg),
    accentInkOnAccent: contrastRatio(p.accentInk, p.accent),
    inkOnSurface1: contrastRatio(p.ink, surface1),
    scrollThumbOnTrack,
    wcagPass: contrastRatio(p.ink, p.bg) >= 7.0
      && contrastRatio(p.muted, p.bg) >= 4.5
      && contrastRatio(p.accentInk, p.accent) >= 4.5
      && scrollThumbOnTrack >= 3.0,
  };

  return {
    ...p,
    elevation: {
      surface0: { hex: surface0, oklch: hexToOklch(surface0).css },
      surface1: { hex: surface1, oklch: hexToOklch(surface1).css },
      surface2: { hex: surface2, oklch: hexToOklch(surface2).css },
      surface3: { hex: surface3, oklch: hexToOklch(surface3).css },
      surface4: { hex: surface4, oklch: hexToOklch(surface4).css },
    },
    tokens: {
      inkPrimary: { hex: p.ink, oklch: hexToOklch(p.ink).css },
      inkSecondary: { hex: inkSecondary, oklch: hexToOklch(inkSecondary).css },
      inkMuted: { hex: p.muted, oklch: hexToOklch(p.muted).css },
      borderSubtle: { hex: borderSubtle, oklch: hexToOklch(borderSubtle).css },
      borderStrong: { hex: borderStrong, oklch: hexToOklch(borderStrong).css },
      accent: { hex: p.accent, oklch: hexToOklch(p.accent).css },
      accentHover: { hex: accentHover, oklch: hexToOklch(accentHover).css },
      accentInk: { hex: p.accentInk, oklch: hexToOklch(p.accentInk).css },
      accentWash: { hex: accentWash, oklch: hexToOklch(accentWash).css },
    },
    semantic,
    contrast,
  };
}

// ---------------------------------------------------------------------------
// BM25 Search Engine (Zero Dependencies)
// ---------------------------------------------------------------------------
function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

class BM25Index {
  constructor(items, textFn, k1 = 1.5, b = 0.75) {
    this.items = items;
    this.k1 = k1;
    this.b = b;
    this.docs = items.map((item) => tokenize(textFn(item)));
    this.N = this.docs.length;
    this.avgdl = this.N ? this.docs.reduce((s, d) => s + d.length, 0) / this.N : 1;
    this.df = new Map();
    for (const doc of this.docs) {
      for (const tok of new Set(doc)) {
        this.df.set(tok, (this.df.get(tok) || 0) + 1);
      }
    }
    this.idf = new Map();
    for (const [tok, freq] of this.df.entries()) {
      this.idf.set(tok, Math.log((this.N - freq + 0.5) / (freq + 0.5) + 1));
    }
  }

  search(query, limit = 3) {
    const qTokens = tokenize(query);
    if (!qTokens.length) return this.items.slice(0, limit).map((item) => ({ item, score: 0 }));
    const scored = this.docs.map((doc, idx) => {
      const tf = new Map();
      for (const tok of doc) tf.set(tok, (tf.get(tok) || 0) + 1);
      let score = 0;
      for (const q of qTokens) {
        const idf = this.idf.get(q);
        if (idf === undefined) continue;
        const f = tf.get(q) || 0;
        if (!f) continue;
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + this.b * (doc.length / this.avgdl))));
      }
      return { item: this.items[idx], score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }
}

// ---------------------------------------------------------------------------
// Curated Studio-Grade Knowledge Bases (v8.0.0 — Modular Zero-Shortcut Suite)
// ---------------------------------------------------------------------------

// 5 Distinct Stylistic Archetypes (Anti-Monoculture Engine)
const STYLE_ARCHETYPES = [
  {
    id: 'architectural-editorial',
    name: 'Architectural Editorial',
    keywords: 'architecture studio gallery museum swiss minimalist brutalist editorial agency portfolio publishing',
    surfaceLanguage: 'Flat architectural planes, razor-sharp 1px structural borders, stark light/dark chapter bands, disciplined negative space',
    elevation: 'Tonal contrast + hairline dividers rather than heavy drop shadows',
    geometry: 'Sharp 0-2px corners; rectangular buttons and structural underline tabs (default anti-slop baseline)',
    motionTone: 'Geometric clip-path wipes, crisp 220-260ms architectural easing [0.22, 1, 0.36, 1]',
  },
  {
    id: 'tactile-elevation-depth',
    name: 'Tactile Elevation & Depth',
    keywords: 'saas workspace dashboard fintech product launch 3d hardware flagship camera vehicle tactile depth layered',
    surfaceLanguage: '5-step OKLCH chroma-tinted tonal ladder (--surface-0 .. --surface-4) with calibrated directional elevation and recessed inputs',
    elevation: 'Subtle crisp 1px top-edge highlight + controlled ambient shadow for tactile depth without muddy shadow-xl mush',
    geometry: 'Precision 2-6px radii with clean tactile press states and clear focus rings',
    motionTone: 'Physical deceleration curves, tactile spring detents, smooth spatial transitions',
  },
  {
    id: 'warm-organic-craft',
    name: 'Warm Organic Craft',
    keywords: 'luxury atelier jewellery perfume restaurant bakery coffee hospitality wine fashion wellness healthcare editorial warm organic',
    surfaceLanguage: 'Warm limestone, parchment, alabaster, or espresso substrates paired with rich full-bleed macro photography',
    elevation: 'Soft tonal warmth and subtle fabric/paper contrast instead of harsh neon borders',
    geometry: 'Calm 0-6px tailored radii, optical display serifs paired with humanist sans',
    motionTone: 'Unhurried 320-400ms opacity/unmask reveals and calm camera drifts honoring prefers-reduced-motion',
  },
  {
    id: 'high-density-telemetry',
    name: 'High-Density Telemetry',
    keywords: 'aerospace aviation maritime robotics logistics medical hmi cockpit trading observability devtool terminal cli telemetry data',
    surfaceLanguage: 'High-contrast instrument grids, strict tabular-nums alignment, unambiguous semantic alarm hierarchy (ok/warn/danger)',
    elevation: 'Crisp hairline cell separation with zero decorative fluff or fake placeholder IDs',
    geometry: 'Instrument-grade 0-4px radii; legitimate live domain telemetry allowed via --allow-telemetry-data',
    motionTone: 'Fast utilitarian 120-180ms state feedback and instant zero-jank filter/sort updates',
  },
  {
    id: 'expressive-consumer-playful',
    name: 'Expressive Consumer / Playful',
    keywords: 'consumer mobile app android ios music fitness social cartoon playful mascot creator game brand streaming booking',
    surfaceLanguage: 'Confident brand-forward color accents, expressive focal visuals, welcoming surfaces tuned for daily consumer touch',
    elevation: 'Native platform depth (M3 tonal elevation / Apple vibrancy) and tactile interactive feedback',
    geometry: 'Brand-adaptive soft radii (4-16px) and native capsules/pills unlocked seamlessly via --allow-pills',
    motionTone: 'Native spring() physics, responsive gesture transitions, shared element continuity',
  },
];

const STRICT_HTTPS_ALLOWLIST = [
  'media.uizze.com',
  'poly.pizza',
  'kenney.nl',
  'quaternius.com',
  '3d.si.edu',
  'nasa3d.arc.nasa.gov',
  'dl.polyhaven.org',
  'prod.spline.design',
  'sketchfab.com',
  'unpkg.com',
  'cdn.jsdelivr.net',
];

const DOMAINS = [
  {
    id: 'cinematic-3d-iframe-stage',
    category: 'Complex 3D Interactive / Scroll-to-Iframe Stage (PLAN C)',
    keywords: '3d iframe spline threejs construction building tower truck portal walkthrough crane interactive scroll complex stage',
    preferredStyleArchetype: 'tactile-elevation-depth',
    preferredPalette: 'volcanic-basalt-chartreuse',
    preferredFont: 'bricolage-editorial',
    preferredArchetype: 'plan-c-3d-portal-stage',
    preferredShader: 'atmospheric-nebula-grain',
    radiusScale: '0,2,4',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Full-viewport 3D stage with lateral editorial HUD anchors, split-screen horizontal road track, and unobstructed central focal volume',
    motion: 'PLAN C Triple-Track Real 3D: Track 1 <spline-viewer> Depth-Sandwich, Track 2 Keyframe->FFmpeg Canvas Scrub, or Track 3 Local Draco .glb + Blender MCP',
    antiPatterns: 'Scroll-trapping 3D wrappers, raw primitive sculpting (Box/Cylinder/Sphere), pill buttons, centered text covering 3D subject, missing ARIA focus trap',
  },
  {
    id: 'cinematic-3d-launch',
    category: 'Cinematic 3D / Product Launch / Awwwards Showcase',
    keywords: '3d cinematic scroll launch showcase awwwards hero flagship hardware drone watch vehicle camera interactive webgl reveal',
    preferredStyleArchetype: 'tactile-elevation-depth',
    preferredPalette: 'obsidian-ember',
    preferredFont: 'bricolage-editorial',
    preferredArchetype: 'depth-sandwich-hero',
    preferredShader: 'atmospheric-nebula-grain',
    radiusScale: '0,2,4',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Dramatic negative space, full-bleed chapters, lateral copy margins leaving central 3D/canvas unobstructed',
    motion: 'Lenis synced to GSAP ticker + ScrollTrigger scrub (0.5) or Framer Motion useScroll + useTransform; GPU-only transforms',
    antiPatterns: 'Raw primitive 3D sculpting, pill CTA buttons, centered text covering the 3D subject, blocking preloaders, heavy post-processing on mobile',
  },
  {
    id: 'editorial-architecture',
    category: 'Architecture / Industrial Design / Studio Portfolio',
    keywords: 'architecture studio portfolio interior industrial design furniture gallery museum brutalist swiss minimalist editorial agency',
    preferredStyleArchetype: 'architectural-editorial',
    preferredPalette: 'limestone-obsidian',
    preferredFont: 'syne-grotesk-editorial',
    preferredArchetype: 'split-band-contrast',
    preferredShader: 'topographic-contour',
    radiusScale: '0,2',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Asymmetric Swiss grid, 1px hairline dividers, generous architectural margins, stark concrete/obsidian band alternation',
    motion: 'Geometric clip-path wipes, self-inking SVG architectural plans (stroke-dashoffset), restrained 240ms cubic-bezier(0.22,1,0.36,1)',
    antiPatterns: 'Mushy drop shadows, rounded-full tags, fake serial codes (ID-0000), decorative double slashes (//), crowded card decks',
  },
  {
    id: 'luxury-ecommerce',
    category: 'Luxury E-Commerce / Jewellery / Horology / Fashion Atelier',
    keywords: 'luxury ecommerce jewellery jewelry watch horology perfume fashion atelier boutique couture storefront handbag fragrance wine',
    preferredStyleArchetype: 'warm-organic-craft',
    preferredPalette: 'velvet-burgundy-alabaster',
    preferredFont: 'cormorant-instrument',
    preferredArchetype: 'macro-camera-scroll',
    preferredShader: 'fluted-chromatic-glass',
    radiusScale: '0,2,4',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Gallery-like quietness, macro focal photography, crisp 1px borders, effortless Add-to-Bag in lower 42% thumb arc on 6.9" phones',
    motion: 'Single-camera continuous macro scroll zoom + fast rewind, smooth fabric/flavor palette transitions, subtle 350ms image unmask',
    antiPatterns: 'Discount-store red urgency banners, pill filter chips, low-contrast serif over busy photos, cramped multi-column mobile grids',
  },
  {
    id: 'developer-ai-platform',
    category: 'Developer Tooling / AI Infrastructure / Engineering Platform',
    keywords: 'developer devtool api cli cloud infra infrastructure database ai agent platform observability sdk code compiler terminal',
    preferredStyleArchetype: 'high-density-telemetry',
    preferredPalette: 'graphite-amber-signal',
    preferredFont: 'space-grotesk-ibm',
    preferredArchetype: 'bento-spec-matrix',
    preferredShader: 'ascii-bayer-dither',
    radiusScale: '0,2,4,6',
    allowPills: false,
    allowTelemetryData: true,
    density: 'High-clarity technical hierarchy, real interactive playground or terminal proof in viewport 1, zero marketing fluff',
    motion: 'Crisp 150-220ms state transitions, live keyboard command palette (Cmd+K), instant zero-jank code/tab switching',
    antiPatterns: 'Default #0066FF/#2563EB SaaS blue, AI purple/pink glow gradients, fake telemetry chains (SYS · LIVE · V2), pill status badges',
  },
  {
    id: 'b2b-saas-dashboard',
    category: 'B2B SaaS / Operational Workspace / Analytics Dashboard',
    keywords: 'saas dashboard analytics bi crm erp workspace productivity kanban admin billing table metrics operations enterprise',
    preferredStyleArchetype: 'tactile-elevation-depth',
    preferredPalette: 'slate-paper-forest',
    preferredFont: 'plus-jakarta-mono',
    preferredArchetype: 'operational-shell',
    preferredShader: 'none-architectural-flat',
    radiusScale: '2,4,6',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Scannable operational hierarchy, tabular-nums alignment, sticky table headers, stacked summary cards below 640px',
    motion: 'Fast utilitarian micro-transitions (120-180ms), Skeleton Shimmer loaders (never lone spinners), zero distracting parallax',
    antiPatterns: 'Visible debug state-switcher toolbars, floating cards with thick shadow-xl, pill badges everywhere, unaligned metrics',
  },
  {
    id: 'fintech-trading',
    category: 'Fintech / Banking / Institutional Trading / Treasury',
    keywords: 'fintech bank banking finance trading crypto wallet treasury wealth payment checkout accounting institutional',
    preferredStyleArchetype: 'high-density-telemetry',
    preferredPalette: 'midnight-brass-emerald',
    preferredFont: 'instrument-sans-jetbrains',
    preferredArchetype: 'bento-spec-matrix',
    preferredShader: 'liquid-mercury-chrome',
    radiusScale: '0,2,4,6',
    allowPills: false,
    allowTelemetryData: true,
    density: 'Zero-ambiguity numeric precision (tabular-nums), clear semantic profit/risk indicators, transparent fee hierarchy',
    motion: 'Fluid number transitions, crisp confirmation feedback, tactile focus states, zero whimsical bounce',
    antiPatterns: 'Playful neon slop, pill action buttons, hidden fees, low-contrast muted figures on dark surfaces',
  },
  {
    id: 'culinary-hospitality',
    category: 'Hospitality / Restaurant / Culinary / Artisan Beverage',
    keywords: 'restaurant food bakery cafe coffee beverage drink cocktail hotel hospitality travel resort culinary dining',
    preferredStyleArchetype: 'warm-organic-craft',
    preferredPalette: 'espresso-cream-terracotta',
    preferredFont: 'fraunces-dm-sans',
    preferredArchetype: 'pinned-product-assembly',
    preferredShader: 'atmospheric-nebula-grain',
    radiusScale: '0,2,4',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Warm tactile editorial pacing, appetizing full-bleed photography, immediate reservation or menu action in viewport 1',
    motion: 'Sequential pinned layer assembly on scroll (ingredients/craft steps) + smooth flavor palette alchemy',
    antiPatterns: 'Generic stock food collages, pill category tabs, unreadable script text over photos, buried booking CTA',
  },
  {
    id: 'creative-brand-mascot',
    category: 'Interactive Consumer Brand / Playful Studio / Creator Product',
    keywords: 'consumer brand playful interactive mascot character studio creative app social music fitness cartoon game agency storytelling',
    preferredStyleArchetype: 'expressive-consumer-playful',
    preferredPalette: 'chalk-ink-vermilion',
    preferredFont: 'clash-satoshi-mono',
    preferredArchetype: 'cursor-tracked-frame-grid',
    preferredShader: 'polar-aurora-curtains',
    radiusScale: '0,4,8,12,16',
    allowPills: true,
    allowTelemetryData: false,
    density: 'Confident focal spectacle with brand-adaptive geometry and tactile interactive delight',
    motion: 'Cursor-tracked multi-angle filmed frame grid OR elastic spring pointer warp (Framer Motion useSpring), guarded for touch',
    antiPatterns: 'Sticky hover traps on touchscreens, fuzzy neon glows, childish clipart emojis used as UI icons',
  },
  {
    id: 'nordic-consulting-climate',
    category: 'Climate Tech / Clean Energy / Nordic Brand / Institutional Editorial',
    keywords: 'climate energy solar sustainability nordic consulting law advisory institutional research architecture clean',
    preferredStyleArchetype: 'architectural-editorial',
    preferredPalette: 'nordic-sandstone-cobalt',
    preferredFont: 'newsreader-public-sans',
    preferredArchetype: 'swiss-architectural-grid',
    preferredShader: 'topographic-contour',
    radiusScale: '0,2,4',
    allowPills: false,
    allowTelemetryData: false,
    density: 'Quiet authority, editorial typography, verifiable impact metrics, high-legibility light polarity with deep cobalt accents',
    motion: 'Smooth 260ms architectural transitions, crisp scroll progress hairlines, zero gimmicky bounce',
    antiPatterns: 'Generic green leaf clipart, pill badges, over-saturated neon gradients',
  },
  {
    id: 'aerospace-space-deep-tech',
    category: 'Aerospace / Aviation / Maritime / Logistics / Robotics / Deep-Tech HMI',
    keywords: 'space lunar rocket aerospace aviation maritime logistics fleet drone robotics lidar telemetry autonomous flight mission industrial hmi cockpit hardware live sports broadcast',
    preferredStyleArchetype: 'high-density-telemetry',
    preferredPalette: 'void-titanium-signal',
    preferredFont: 'archivo-ibm-mono',
    preferredArchetype: 'parallax-svg-trajectory',
    preferredShader: 'eclipse-god-rays',
    radiusScale: '0,2',
    allowPills: false,
    allowTelemetryData: true,
    density: 'Precision engineering schematic aesthetic, clear alarm hierarchy, unobstructed central viewport, genuine live domain telemetry',
    motion: 'Multi-layer depth parallax + self-inking SVG orbital/trajectory blueprint + horizontal mission reel on vertical scroll',
    antiPatterns: 'Fake placeholder serial codes (ID-0000) or decorative slashes instead of genuine functional telemetry',
  },
  {
    id: 'healthcare-clinical',
    category: 'Healthcare / Clinical / Biotech / Medical Instrumentation',
    keywords: 'healthcare medical clinic biotech wellness telemedicine patient diagnostic lab hospital science pharma health',
    preferredStyleArchetype: 'warm-organic-craft',
    preferredPalette: 'porcelain-pine-cobalt',
    preferredFont: 'newsreader-public-sans',
    preferredArchetype: 'swiss-architectural-grid',
    preferredShader: 'pool-caustics',
    radiusScale: '2,4,6',
    allowPills: false,
    allowTelemetryData: true,
    density: 'Calm WCAG AAA readability (16px+ body, >= 7:1 primary ink), unambiguous actions, transparent credentials and booking',
    motion: 'Restrained, low-amplitude transitions honoring prefers-reduced-motion; zero jarring parallax or flashing effects',
    antiPatterns: 'Neon cyberpunk dark modes, dense jargon without hierarchy, microscopic touch targets, artificial countdown urgency',
  },
  {
    id: 'native-mobile-app',
    category: 'Native Android (Jetpack Compose / M3) & Native iOS / visionOS (SwiftUI)',
    keywords: 'mobile app android ios visionos swiftui jetpack compose material3 flutter react native consumer streaming social booking',
    preferredStyleArchetype: 'expressive-consumer-playful',
    preferredPalette: 'obsidian-sage-ink',
    preferredFont: 'sf-inter-geometric-alt',
    preferredArchetype: 'native-adaptive-shell',
    preferredShader: 'none-architectural-flat',
    radiusScale: '4,8,12,16',
    allowPills: true,
    allowTelemetryData: false,
    density: 'Native Platform First: Dynamic system insets, M3 CircleShape/FilterChip & SwiftUI Capsule()/Dynamic Island idioms unlocked, Compact (360-440px / 6.9") -> Medium/Expanded',
    motion: 'Native spring() physics, Shared Element Transitions, Pull-to-Refresh, Skeleton Shimmer, Swipe-to-Undo, Predictive/Edge-Swipe Back',
    antiPatterns: 'Wrapped-website chrome, hardcoded 44px status bars, 2-column crushed phone cards, desktop modals on phones, missing @Preview/#Preview',
  },
];

// All 14 palettes mathematically verified for WCAG AA/AAA (>= 7:1 primary ink, >= 4.5:1 muted ink & accent CTA, >= 3:1 scrollbar thumb/track)
const PALETTES = [
  {
    id: 'obsidian-ember',
    name: 'Obsidian & Smoked Ember',
    keywords: 'dark luxury cinematic 3d hardware flagship obsidian amber ember',
    mode: 'dark',
    bg: '#090A0D',
    surface: '#12141A',
    ink: '#F2F0EB',
    muted: '#9D9B95',
    border: '#262A34',
    accent: '#E27442',
    accentInk: '#090A0D',
    chapterAltBg: '#F1ECE4',
    chapterAltInk: '#121316',
    scrollTrack: '#0C0D11',
    scrollThumb: '#646D80',
    scrollThumbHover: '#E27442',
  },
  {
    id: 'volcanic-basalt-chartreuse',
    name: 'Volcanic Basalt & Signal Chartreuse',
    keywords: '3d construction industrial heavy engineering architecture brutalist dark basalt chartreuse yellow',
    mode: 'dark',
    bg: '#0B0C0B',
    surface: '#141614',
    ink: '#F1F2EC',
    muted: '#9AA096',
    border: '#2A2E29',
    accent: '#C9E24B',
    accentInk: '#0B0C0B',
    chapterAltBg: '#EDEBE4',
    chapterAltInk: '#111210',
    scrollTrack: '#0E100E',
    scrollThumb: '#667064',
    scrollThumbHover: '#C9E24B',
  },
  {
    id: 'limestone-obsidian',
    name: 'Architectural Limestone & Ink',
    keywords: 'light architecture editorial gallery concrete brutalist swiss studio minimal',
    mode: 'light',
    bg: '#F4F1EC',
    surface: '#EAE5DC',
    ink: '#121211',
    muted: '#575550',
    border: '#CFC9BE',
    accent: '#1B3B2F',
    accentInk: '#F4F1EC',
    chapterAltBg: '#121311',
    chapterAltInk: '#F4F1EC',
    scrollTrack: '#EAE5DC',
    scrollThumb: '#726C63',
    scrollThumbHover: '#121211',
  },
  {
    id: 'atelier-parchment-bronze',
    name: 'Atelier Parchment & Burnished Bronze',
    keywords: 'luxury jewellery horology fashion perfume warm ivory bronze couture editorial',
    mode: 'light',
    bg: '#F7F4EE',
    surface: '#EFE9DF',
    ink: '#181512',
    muted: '#5F564D',
    border: '#D8CFC2',
    accent: '#7D4E22',
    accentInk: '#F7F4EE',
    chapterAltBg: '#171411',
    chapterAltInk: '#F7F4EE',
    scrollTrack: '#EFE9DF',
    scrollThumb: '#7B6F5F',
    scrollThumbHover: '#7D4E22',
  },
  {
    id: 'velvet-burgundy-alabaster',
    name: 'Alabaster Silk & Deep Oxblood',
    keywords: 'luxury couture boutique wine perfume jewellery fashion editorial burgundy oxblood',
    mode: 'light',
    bg: '#F6F2EE',
    surface: '#EDE6DF',
    ink: '#1A1113',
    muted: '#614F53',
    border: '#D7CBC7',
    accent: '#6E1E2B',
    accentInk: '#F6F2EE',
    chapterAltBg: '#180E10',
    chapterAltInk: '#F6F2EE',
    scrollTrack: '#EDE6DF',
    scrollThumb: '#7B696C',
    scrollThumbHover: '#6E1E2B',
  },
  {
    id: 'graphite-amber-signal',
    name: 'Graphite Foundry & Signal Amber',
    keywords: 'developer ai infra cli code terminal dark technical engineering cloud',
    mode: 'dark',
    bg: '#0C0D0F',
    surface: '#14161A',
    ink: '#ECEEF2',
    muted: '#9399A6',
    border: '#252932',
    accent: '#DDA02C',
    accentInk: '#0C0D0F',
    chapterAltBg: '#F0F1F3',
    chapterAltInk: '#0C0D0F',
    scrollTrack: '#0F1115',
    scrollThumb: '#626C80',
    scrollThumbHover: '#DDA02C',
  },
  {
    id: 'slate-paper-forest',
    name: 'Drafting Paper & Deep Forest',
    keywords: 'saas b2b dashboard operational analytics clean light professional green',
    mode: 'light',
    bg: '#F7F8F6',
    surface: '#FFFFFF',
    ink: '#131715',
    muted: '#505A54',
    border: '#D8DDD9',
    accent: '#165A41',
    accentInk: '#FFFFFF',
    chapterAltBg: '#111916',
    chapterAltInk: '#F4F7F5',
    scrollTrack: '#EDF0ED',
    scrollThumb: '#6A7770',
    scrollThumbHover: '#165A41',
  },
  {
    id: 'midnight-brass-emerald',
    name: 'Midnight Vault & Sovereign Brass',
    keywords: 'fintech banking wealth trading crypto dark institutional finance',
    mode: 'dark',
    bg: '#0A0E12',
    surface: '#121820',
    ink: '#EEF1F4',
    muted: '#939EAE',
    border: '#222C38',
    accent: '#CFA95E',
    accentInk: '#0A0E12',
    chapterAltBg: '#F1F3F5',
    chapterAltInk: '#0A0E12',
    scrollTrack: '#0D1218',
    scrollThumb: '#5D7088',
    scrollThumbHover: '#CFA95E',
  },
  {
    id: 'espresso-cream-terracotta',
    name: 'Roast Espresso, Cream & Terracotta',
    keywords: 'food restaurant bakery coffee hospitality culinary warm terracotta',
    mode: 'light',
    bg: '#F5EFE6',
    surface: '#ECE3D5',
    ink: '#1E1510',
    muted: '#5E4E43',
    border: '#D6C7B4',
    accent: '#A43E1F',
    accentInk: '#F5EFE6',
    chapterAltBg: '#1C1410',
    chapterAltInk: '#F5EFE6',
    scrollTrack: '#ECE3D5',
    scrollThumb: '#7B6955',
    scrollThumbHover: '#A43E1F',
  },
  {
    id: 'chalk-ink-vermilion',
    name: 'Editorial Chalk, Jet Ink & Vermilion',
    keywords: 'creative agency playful studio consumer brand bold poster red vermilion',
    mode: 'light',
    bg: '#F8F7F4',
    surface: '#ECEAE3',
    ink: '#0F0F0E',
    muted: '#575651',
    border: '#D4D1C7',
    accent: '#B9301B',
    accentInk: '#F8F7F4',
    chapterAltBg: '#10100F',
    chapterAltInk: '#F8F7F4',
    scrollTrack: '#ECEAE3',
    scrollThumb: '#747065',
    scrollThumbHover: '#B9301B',
  },
  {
    id: 'nordic-sandstone-cobalt',
    name: 'Nordic Sandstone & Deep Cobalt Ink',
    keywords: 'climate energy solar nordic consulting advisory institutional editorial clean',
    mode: 'light',
    bg: '#F5F3EE',
    surface: '#ECE8DF',
    ink: '#121720',
    muted: '#525A66',
    border: '#D2CCC1',
    accent: '#1B3F6B',
    accentInk: '#F5F3EE',
    chapterAltBg: '#101621',
    chapterAltInk: '#F5F3EE',
    scrollTrack: '#ECE8DF',
    scrollThumb: '#726D63',
    scrollThumbHover: '#1B3F6B',
  },
  {
    id: 'void-titanium-signal',
    name: 'Deep Void, Titanium & Launch Orange',
    keywords: 'space aerospace rocket robotics telemetry drone hmi hardware dark',
    mode: 'dark',
    bg: '#07080A',
    surface: '#101216',
    ink: '#F0F2F5',
    muted: '#9198A6',
    border: '#232730',
    accent: '#EB6A38',
    accentInk: '#07080A',
    chapterAltBg: '#EFEFF1',
    chapterAltInk: '#0A0B0E',
    scrollTrack: '#0A0C0F',
    scrollThumb: '#626B80',
    scrollThumbHover: '#EB6A38',
  },
  {
    id: 'porcelain-pine-cobalt',
    name: 'Clinical Porcelain & Deep Pine',
    keywords: 'healthcare medical clinical biotech science calm accessible light',
    mode: 'light',
    bg: '#F6F8F7',
    surface: '#FFFFFF',
    ink: '#101B19',
    muted: '#495B57',
    border: '#D2DDD9',
    accent: '#0E5E54',
    accentInk: '#FFFFFF',
    chapterAltBg: '#0E1A18',
    chapterAltInk: '#F4F8F7',
    scrollTrack: '#EAF0EE',
    scrollThumb: '#637B74',
    scrollThumbHover: '#0E5E54',
  },
  {
    id: 'obsidian-sage-ink',
    name: 'Tactile Charcoal & Mineral Sage',
    keywords: 'mobile app native android ios dark surface calm modern sage',
    mode: 'dark',
    bg: '#0E1011',
    surface: '#171A1C',
    ink: '#F1F3F2',
    muted: '#99A09D',
    border: '#282D30',
    accent: '#7FA994',
    accentInk: '#0E1011',
    chapterAltBg: '#F2F4F3',
    chapterAltInk: '#0E1011',
    scrollTrack: '#121517',
    scrollThumb: '#657076',
    scrollThumbHover: '#7FA994',
  },
];

const TYPOGRAPHY = [
  {
    id: 'bricolage-editorial',
    name: 'Bricolage Grotesque + Plus Jakarta Sans + Space Mono',
    keywords: 'cinematic 3d flagship modern bold display launch studio scrolltide construction',
    display: 'Bricolage Grotesque',
    body: 'Plus Jakarta Sans',
    mono: 'Space Mono',
    displaySpec: 'weight 700-800, line-height 0.94-1.0, letter-spacing -0.03em, clamp(2.5rem, 6vw, 5.5rem)',
    bodySpec: 'weight 400-500, line-height 1.55-1.65, 16px-18px, max-width 64ch',
    googleFonts: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap',
  },
  {
    id: 'syne-grotesk-editorial',
    name: 'Syne + Instrument Sans + IBM Plex Mono',
    keywords: 'architecture studio gallery portfolio avant-garde swiss editorial agency',
    display: 'Syne',
    body: 'Instrument Sans',
    mono: 'IBM Plex Mono',
    displaySpec: 'weight 700-800, line-height 0.95, letter-spacing -0.03em, clamp(2.4rem, 5.5vw, 5rem)',
    bodySpec: 'weight 400-500, line-height 1.6, 16px-17px, max-width 62ch',
    googleFonts: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&family=Syne:wght@600;700;800&display=swap',
  },
  {
    id: 'cormorant-instrument',
    name: 'Cormorant Garamond + Instrument Sans',
    keywords: 'luxury jewellery horology fashion perfume atelier editorial serif couture',
    display: 'Cormorant Garamond',
    body: 'Instrument Sans',
    mono: 'IBM Plex Mono',
    displaySpec: 'weight 500-600 (italic emphasis on focal verb/noun), line-height 0.96, letter-spacing -0.02em, clamp(2.8rem, 6.5vw, 5.75rem)',
    bodySpec: 'weight 400-500, line-height 1.65, 16px, max-width 60ch',
    googleFonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Instrument+Sans:wght@400;500;600&display=swap',
  },
  {
    id: 'space-grotesk-ibm',
    name: 'Space Grotesk + IBM Plex Sans + JetBrains Mono',
    keywords: 'developer ai infra engineering api cli code cloud platform technical',
    display: 'Space Grotesk',
    body: 'IBM Plex Sans',
    mono: 'JetBrains Mono',
    displaySpec: 'weight 600-700, line-height 1.0, letter-spacing -0.03em, clamp(2.25rem, 4.8vw, 4.25rem)',
    bodySpec: 'weight 400-500, line-height 1.6, 16px, tabular-nums on metrics',
    googleFonts: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@600;700&display=swap',
  },
  {
    id: 'plus-jakarta-mono',
    name: 'Plus Jakarta Sans + IBM Plex Mono',
    keywords: 'saas dashboard analytics operational enterprise productivity table',
    display: 'Plus Jakarta Sans',
    body: 'Plus Jakarta Sans',
    mono: 'IBM Plex Mono',
    displaySpec: 'weight 700, line-height 1.08, letter-spacing -0.025em, clamp(1.85rem, 3.2vw, 2.75rem)',
    bodySpec: 'weight 400-500, line-height 1.55, 15px-16px, tabular-nums on KPIs & columns',
    googleFonts: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  },
  {
    id: 'instrument-sans-jetbrains',
    name: 'Instrument Serif + Instrument Sans + JetBrains Mono',
    keywords: 'fintech banking wealth institutional authority finance editorial',
    display: 'Instrument Serif',
    body: 'Instrument Sans',
    mono: 'JetBrains Mono',
    displaySpec: 'weight 400 (with crisp italic accent), line-height 1.0, letter-spacing -0.02em, clamp(2.75rem, 5.2vw, 4.75rem)',
    bodySpec: 'weight 400-500, line-height 1.6, 16px, tabular-nums on figures',
    googleFonts: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap',
  },
  {
    id: 'fraunces-dm-sans',
    name: 'Fraunces + DM Sans',
    keywords: 'food restaurant bakery coffee hospitality culinary beverage warm artisan',
    display: 'Fraunces',
    body: 'DM Sans',
    mono: 'Space Mono',
    displaySpec: 'weight 600-700 (optical size soft editorial), line-height 0.98, letter-spacing -0.02em, clamp(2.75rem, 5.5vw, 5rem)',
    bodySpec: 'weight 400-500, line-height 1.62, 16px-17px',
    googleFonts: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,500&display=swap',
  },
  {
    id: 'clash-satoshi-mono',
    name: 'Unbounded + DM Sans + Space Mono',
    keywords: 'playful consumer brand creative studio bold poster game interactive',
    display: 'Unbounded',
    body: 'DM Sans',
    mono: 'Space Mono',
    displaySpec: 'weight 700, line-height 0.96, letter-spacing -0.03em, clamp(2.4rem, 5vw, 4.5rem)',
    bodySpec: 'weight 400-500, line-height 1.58, 16px',
    googleFonts: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Mono:wght@400;700&family=Unbounded:wght@600;700;800&display=swap',
  },
  {
    id: 'archivo-ibm-mono',
    name: 'Archivo + IBM Plex Sans + IBM Plex Mono',
    keywords: 'aerospace space robotics telemetry hardware automotive industrial hmi',
    display: 'Archivo',
    body: 'IBM Plex Sans',
    mono: 'IBM Plex Mono',
    displaySpec: 'weight 700-800 (condensed/tight), line-height 0.96, letter-spacing -0.03em, clamp(2.5rem, 5.2vw, 4.8rem)',
    bodySpec: 'weight 400-500, line-height 1.55, 16px, tabular-nums mandatory',
    googleFonts: 'https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap',
  },
  {
    id: 'newsreader-public-sans',
    name: 'Newsreader + Public Sans',
    keywords: 'healthcare medical clinical biotech science legal government accessible climate nordic',
    display: 'Newsreader',
    body: 'Public Sans',
    mono: 'IBM Plex Mono',
    displaySpec: 'weight 500-600, line-height 1.06, letter-spacing -0.02em, clamp(2.25rem, 4.2vw, 3.75rem)',
    bodySpec: 'weight 400-500, line-height 1.65, 16px-18px (WCAG AAA friendly)',
    googleFonts: 'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;1,6..72,500&family=Public+Sans:wght@400;500;600&display=swap',
  },
  {
    id: 'sf-inter-geometric-alt',
    name: 'Native System Display (SF Pro / Roboto Flex) + Manrope (Web)',
    keywords: 'mobile app native android ios swiftui jetpack compose material3',
    display: 'Manrope (Web) / SF Pro Display (iOS) / Roboto Flex (Android)',
    body: 'Manrope (Web) / SF Pro Text (iOS) / Roboto (Android)',
    mono: 'SF Mono / JetBrains Mono',
    displaySpec: 'Dynamic Type / sp scale, line-height 1.08, tight tracking on Large Titles',
    bodySpec: '16px/16sp baseline, 1.5 line-height, resilient to Font Scale 1.3f / Accessibility XXL',
    googleFonts: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&display=swap',
  },
];

const ARCHETYPES = [
  {
    id: 'plan-c-3d-portal-stage',
    name: 'PLAN C — Multi-Act Triple-Track Real 3D Stage (Spline / Keyframe Canvas / Draco .glb)',
    keywords: '3d iframe spline construction tower crane truck portal walkthrough building complex stage plan-c',
    structure: 'Act 1 Diegetic Hero -> Act 2 Split-screen 3D stage (top) + horizontal road track (bottom, translateX = -p*(trackW-vw)) -> Act 3 Dark-interior portal transition -> Act 4 Interactive detail/level picker with full ARIA focus trap & ESC exit',
    assetPath: 'PLAN C (`references/plan-c-3d-iframe-stage.md`): Track 1 <spline-viewer> Depth-Sandwich, Track 2 Keyframe->FFmpeg HiDPI .webp Canvas Scrub, or Track 3 Local Draco .glb + Blender MCP (ZERO raw primitive sculpting)',
    mobileAdaptation: 'Reversible 3-tier scaling: 6.9" flagship (440x956) runs mobile-lite .glb or 15fps 720px WebP canvas + stacked chapters; pointer-events:none default + role="region" + aria-live="polite" + ESC exit; Safe tier freezes clean static poster under prefers-reduced-motion',
  },
  {
    id: 'depth-sandwich-hero',
    name: 'Depth-Sandwich 3D / Video Hero',
    keywords: '3d cinematic hero flagship eagle product launch scrolltide webgl video depth sandwich',
    structure: 'Z0 full-bleed shader or seamless-loop frame canvas -> Z1 oversized display typography (-0.03em, 0.95 leading) -> Z2 foreground 3D subject/cutout overlapping letters -> Z3 razor-clean architectural top bar + lateral metric/proof blocks (no center obstruction)',
    assetPath: 'Path A (Canvas Frame-Scrubbing + FFmpeg .webp) or Path B (Three.js/R3F Draco .glb) + optional zero-dep WebGL shader backdrop',
    mobileAdaptation: 'Container-query reversible stack across 360px, 390px, and 440px (6.9"); downscale frame tier below 768px; preserve 100dvh viewport-1 CTA in thumb arc',
  },
  {
    id: 'parallax-svg-trajectory',
    name: 'Multi-Layer Parallax + Self-Inking SVG Trajectory + Horizontal Reel',
    keywords: 'space lunar aerospace expedition timeline journey roadmap storytelling parallax svg trajectory horizontal reel',
    structure: 'Pinned multi-layer depth canvas (4-6 parallax planes) -> scroll-drawn SVG technical path (stroke-dashoffset) -> pinned horizontal track driven by vertical scroll -> crisp final conversion act',
    assetPath: 'Path C (Pure Code 2.5D + SVG Blueprint) or Hybrid Path A + C',
    mobileAdaptation: 'Reversibly collapses horizontal track into vertical snap acts below 768px; freezes parallax under prefers-reduced-motion',
  },
  {
    id: 'macro-camera-scroll',
    name: 'Single-Camera Continuous Macro-to-Detail Scroll Zoom + Rewind',
    keywords: 'luxury jewellery watch horology product detail macro zoom camera scrollbar storefront',
    structure: 'One continuous scrubbed camera flight gliding from full scene into 3 macro detail stops; each stop reveals a single architectural product specification block in lateral margin, followed by crisp rewind/catalogue act',
    assetPath: 'Path A (Blender MCP / video sequence scrubbed on HiDPI <canvas>) or Path B (Three.js CatmullRomCurve3 spline camera)',
    mobileAdaptation: 'Snap chapter cards below a 4:5 focal canvas frame; thumb-zone Add-to-Bag bar on 6.9" displays',
  },
  {
    id: 'pinned-product-assembly',
    name: 'Pinned Sequential Product-Assembly-on-Scroll',
    keywords: 'food bakery hardware engineering assembly layers exploded view build scroll pinned steps',
    structure: 'Hero hook -> tall pinned assembly track where physical layers/components drop, lock, or explode step-by-step on scroll -> specification matrix -> direct booking/order CTA',
    assetPath: 'Path A (frame-scrubbed assembly) or Path C (layered transparent PNGs / SVG exploded view with GSAP ScrollTrigger)',
    mobileAdaptation: 'Reduce scroll distance by 40% on phones and pin stage cleanly inside top 48dvh with crisp caption below',
  },
  {
    id: 'cursor-tracked-frame-grid',
    name: 'Cursor-Tracked Multi-Angle Filmed Frame Grid',
    keywords: 'mascot character interactive cursor pointer face turn follow mouse portrait playful studio',
    structure: 'Subject photographed/rendered across an N-angle grid (e.g., 5x5 or 9-frame horizontal arc); pointer clientX/clientY selects exact frame index with zero 3D WebGL overhead, paired with typography weight shifts responding to gaze direction',
    assetPath: 'Path A-Lite (single WebP sprite sheet or pre-decoded frame array, <400KB total)',
    mobileAdaptation: 'Map frame index smoothly to vertical scroll progress on touchscreens (zero hover dependency)',
  },
  {
    id: 'split-band-contrast',
    name: 'Split-Band Architectural Contrast (Alabaster / Obsidian)',
    keywords: 'architecture studio gallery portfolio brutalist swiss editorial agency contrast bands',
    structure: 'Full-bleed light architectural hero -> stark obsidian specification/blueprint band with 1px structural gridlines -> curated asymmetric project grid -> editorial manifesto & direct inquiry footer',
    assetPath: 'Path C (100% pure code: clip-path reveals, SVG schematics, focal-framed high-res photography)',
    mobileAdaptation: 'Reversible single-column architectural stack on 360-390px, optional balanced 2-up metric cells via @container >= 410px on 6.9" screens',
  },
  {
    id: 'bento-spec-matrix',
    name: 'Architectural Bento Spec Matrix & Live Proof Hero',
    keywords: 'developer ai saas fintech platform interactive playground demo bento grid specs',
    structure: 'Viewport-1 real interactive proof (live sandbox/calculator/terminal) -> crisp 1px-bordered asymmetric bento capability matrix -> architecture/security breakdown -> transparent pricing -> direct start CTA',
    assetPath: 'Path C + optional subtle 2KB WebGL shader field behind hero only',
    mobileAdaptation: '1-column collapse (<410cqw) with full-width interactive proof and container-query metric pairs on 6.9" (440px)',
  },
  {
    id: 'operational-shell',
    name: 'Data-Dense Operational Shell (Sidebar + Command Palette)',
    keywords: 'dashboard analytics bi crm erp workspace admin table metrics operations',
    structure: 'Collapsible navigation rail/sidebar + sticky contextual top bar (<=3 actions on mobile) + Cmd+K palette + crisp KPI strip + filterable data table/views with invisible behind-the-scenes loading/empty/error states',
    assetPath: 'Pure UI engineering (zero heavy decorative canvases)',
    mobileAdaptation: 'Bottom Navigation Bar (thumb arc on 6.9") + Stacked Summary Cards for tables + Modal Bottom Sheets for filters',
  },
  {
    id: 'swiss-architectural-grid',
    name: 'Swiss Editorial Grid (High-Trust & WCAG AAA)',
    keywords: 'healthcare medical legal institutional education reading calm accessible editorial climate nordic',
    structure: '12-column Swiss baseline grid with explicit typographic hierarchy, immediate primary action in viewport 1, verifiable credentials, structured FAQ/process steps, and clean contact/booking flow',
    assetPath: 'Path C (editorial typography + focal photography, zero distracting motion)',
    mobileAdaptation: '1-column fluid layout across 360px/390px/440px, 16px+ body, >= 48px touch targets',
  },
  {
    id: 'native-adaptive-shell',
    name: 'Future-Proof Adaptive Native Shell (Compact -> Medium/Expanded)',
    keywords: 'mobile app android ios swiftui jetpack compose foldable tablet native',
    structure: 'Edge-to-edge Scaffold/NavigationStack with dynamic WindowInsets/safeAreaInset; Compact (360-440px) uses Bottom Bar + ModalBottomSheet/.sheet detents, automatically promoting to Navigation Rail + List-Detail on Medium/Expanded',
    assetPath: 'Native Compose RuntimeShader (AGSL) / SwiftUI Metal / SF Symbols & bespoke ImageVector',
    mobileAdaptation: 'Native-first across 5.4" (360), 6.1" (390), 6.9" (440), Foldable/Tablet, Landscape, Font Scale 1.3f, and IME open',
  },
];

const SHADERS = [
  {
    id: 'atmospheric-nebula-grain',
    name: 'Atmospheric Film-Grain Nebula (Zero-Dep WebGL)',
    keywords: 'nebula fog grain atmospheric gradient dark warm amber blue hero scrolltide',
    technique: 'Single-pass WebGL fragment shader: domain-warped FBM simplex noise + 2-stop warm/cool studio color field + high-frequency film grain dithering (eliminates 8-bit color banding). Auto-pauses off-screen via IntersectionObserver.',
    budget: '~2KB inline GLSL, dpr <= 2, 0 external packages, static hero frame under prefers-reduced-motion',
  },
  {
    id: 'fluted-chromatic-glass',
    name: 'Fluted / Reeded Chromatic Glass (Zero-Dep WebGL)',
    keywords: 'glass fluted reeded prism chromatic aberration luxury light gradient vertical',
    technique: 'Vertical sinusoidal UV refraction flutes with slight R/G/B channel phase offsets (chromatic edge on each flute) over slow-drifting directional studio light.',
    budget: '~2KB inline GLSL, dpr <= 2, auto-pause off-screen',
  },
  {
    id: 'liquid-mercury-chrome',
    name: 'Liquid Mercury / Studio Chrome (Zero-Dep WebGL)',
    keywords: 'metal chrome mercury liquid reflective studio horizon fintech luxury dark',
    technique: 'Curl-noise normal perturbation sampled against a crisp two-band studio softbox environment horizon (sharp specular ridges with deep obsidian troughs).',
    budget: '~2.5KB inline GLSL, dpr <= 2, auto-pause off-screen',
  },
  {
    id: 'eclipse-god-rays',
    name: 'Spectral Eclipse & Volumetric God Rays (Zero-Dep WebGL)',
    keywords: 'eclipse space dark light rays halo cosmic aerospace flagship',
    technique: 'Signed-distance dark disc + radial angular noise shafts + subtle thin-film spectral corona ring; keeps center legible or frames display typography cleanly.',
    budget: '~2KB inline GLSL, dpr <= 2, auto-pause off-screen',
  },
  {
    id: 'topographic-contour',
    name: 'Topographic Isoline Contour Field (Zero-Dep WebGL / SVG)',
    keywords: 'architecture terrain contour lines topographic map blueprint minimal technical climate',
    technique: 'Smooth 2D noise heightfield quantized via fract(h * N) with fwidth() anti-aliased 1px contour lines and every 5th major elevation line accented.',
    budget: '~1.8KB inline GLSL or pure SVG path animation, crisp at all DPIs',
  },
  {
    id: 'ascii-bayer-dither',
    name: 'Ordered Bayer Dither / Halftone Matrix (Zero-Dep WebGL)',
    keywords: 'developer terminal ascii halftone bayer dither matrix retro technical code',
    technique: '4x4 Bayer ordered dithering threshold over drifting Perlin luminance field for razor-sharp architectural graphic texture without video weight.',
    budget: '~1.8KB inline GLSL, dpr <= 2, crisp editorial monochrome or 1-accent tint',
  },
  {
    id: 'pool-caustics',
    name: 'Refractive Water Caustics (Zero-Dep WebGL)',
    keywords: 'water caustics liquid pool glass teal ocean organic calm',
    technique: 'Iterative dual-layer Voronoi / trigonometric wave interference producing crisp shimmering caustic filaments over deep tinted water.',
    budget: '~2KB inline GLSL, dpr <= 2, auto-pause off-screen',
  },
  {
    id: 'polar-aurora-curtains',
    name: 'Polar Aurora Curtains (Zero-Dep WebGL)',
    keywords: 'aurora boreal curtains light ribbon atmospheric vibrant',
    technique: 'Vertical exponential ribbon curtains modulated by layered harmonic waves and smoothstep horizon fade.',
    budget: '~2KB inline GLSL, dpr <= 2, auto-pause off-screen',
  },
  {
    id: 'none-architectural-flat',
    name: 'Pure Architectural Surface (No Decorative WebGL)',
    keywords: 'saas dashboard admin table operational minimal flat fast utility',
    technique: 'Zero WebGL overhead; rely on crisp 1px structural borders, 5-step OKLCH tonal elevation, and high-contrast typographic hierarchy.',
    budget: '0KB shader overhead, instant TTI and maximum battery efficiency',
  },
];

const STACKS = {
  nextjs: {
    name: 'Next.js (App Router) + Tailwind CSS + Motion / GSAP',
    rules: [
      'Load fonts via next/font/google with display: "swap" and explicit CSS variables bound to Tailwind theme.',
      'Isolate WebGL/Canvas/Lenis/GSAP/Framer Motion/3D iframe bridges inside dedicated "use client" islands; keep layout & metadata as Server Components.',
      'Use container-type: inline-size + clamp() + svh/dvh for reversible adaptation across 360px, 390px, 440px (6.9"), landscape, and 1440px.',
      'Clean up GSAP contexts (ctx.revert()), Lenis ticker callback, ResizeObserver, IntersectionObserver, and WebGL/postMessage listeners on unmount.',
    ],
  },
  react: {
    name: 'React / Vite + Tailwind CSS + Framer Motion / GSAP',
    rules: [
      'Wrap root app in <MotionConfig reducedMotion="user"> so every Framer Motion transition honors OS accessibility settings automatically.',
      'Use useScroll({ target, offset }) + useTransform + useSpring for scroll-linked parallax/scale; never read scrollY in setState.',
      'Use CSS Container Queries (@container) so cards/metrics reversibly adapt between 360px, 390px, 440px (6.9"), and desktop without breakpoint cliffs.',
      'Keep hover-only 3D tilt or magnetic physics behind window.matchMedia("(hover: hover) and (pointer: fine)").',
    ],
  },
  'html-tailwind': {
    name: 'Vanilla HTML / CSS / ES Modules + Tailwind',
    rules: [
      'Declare full OKLCH + Hex 5-step elevation custom properties (--surface-0..4, --scroll-track/thumb/hover) in one global stylesheet.',
      'Use overflow-x: clip on main wrappers (never overflow: hidden on ancestors of position: sticky).',
      'Use min-height: 100dvh / 100svh (never rigid 100vh), clamp() fluid display type, and @container rules for reversible 5.4"-to-6.9" adaptation.',
      'Defer non-critical scripts and preload hero display font + critical frame_0001.webp.',
    ],
  },
  'framer-motion': {
    name: 'Framer Motion (motion/react) Choreography Stack',
    rules: [
      'Animate ONLY GPU-composited properties (x, y, scale, rotate, opacity, clipPath) — never width, height, top, or left.',
      'Use viewport={{ once: true, amount: 0.15 }} on scroll reveals so elements never re-hide or trap users at opacity: 0 on fast scroll.',
      'Use calibrated architectural easing [0.22, 1, 0.36, 1] or crisp springs { stiffness: 320, damping: 32, mass: 0.8 }.',
      'Wrap in <MotionConfig reducedMotion="user"> and provide instant :active press feedback on touch.',
    ],
  },
  'gsap-lenis': {
    name: 'Lenis + GSAP ScrollTrigger + HiDPI Canvas Stack',
    rules: [
      'Bind Lenis strictly to gsap.ticker with a named tick callback + gsap.ticker.lagSmoothing(0) + lenis.on("scroll", ScrollTrigger.update).',
      'Call ScrollTrigger.refresh() after document.fonts.ready, preloader unlock, and reversible resize events; set fastScrollEnd: true + invalidateOnRefresh: true.',
      'Clamp Canvas dpr <= 2, redraw via mathematical drawCover() inside ResizeObserver, and decode critical keyframes via img.decode() while streaming remaining frames asynchronously.',
      'Reduce frame tier (720px @ 15fps) below 768px and freeze cleanly on hero keyframe under prefers-reduced-motion.',
    ],
  },
  threejs: {
    name: 'Three.js / React Three Fiber / ui-3d-spline Dual-Primary 3D Stack',
    rules: [
      'Follow v8.0.0 ui-3d-spline Dual-Primary 3D Routing: Track 1 <spline-viewer> Mandatory Browser Hold (interactive motion/camera rigs, zero premature browser_close) vs. Track 3A Domain-Matched Real .glb (Poly Pizza, Kenney, Quaternius, NASA, Smithsonian, Sketchfab CC0/CC-BY, or Blender MCP) — NEVER load Khronos demo models (DamagedHelmet.glb, FlightHelmet, Duck.glb, Avocado.glb, Lantern.glb, BoomBox.glb, BoxTextured) and NEVER fake 3D with CSS/SVG rects, flat hexagons, or raw primitives (R12 AUTO-VETO).',
      'Keep 3D technical metadata strictly invisible in production UI: zero visible triangle counts (tris), PBR Maps/MetalRough/STUDIO PBR/KHRONOS GLTF labels, hero CC-BY badges, or debug camera/lighting button clusters (Gold Key, Wireframe, Normals, Bounding Box).',
      'Default 3D stage wrappers to pointer-events: none + role="region" + aria-label + "Inspect 3D" button (aria-expanded) + full ARIA focus trap + ESC exit + aria-live="polite"; anchor [data-3d-label]/hotspots in lateral margins so zero bounding boxes intersect <h1>/<h2>/<p>/subtitles (R13 AUTO-VETO).',
      'Clamp pixel ratio (dpr <= 2), strip heavy EffectComposer bloom/bokeh below 768px, implement 3-tier fallback (Ultra -> Balanced 6.9" -> Safe Poster), and under --strict-csp self-host Three.js + local .glb + procedural RoomEnvironment with explicit GPU .dispose() on unmount.',
    ],
  },
  'android-compose': {
    name: 'Native Android (Android Studio / Jetpack Compose / Material 3)',
    rules: [
      'Call enableEdgeToEdge() and bind WindowInsets.safeDrawing / systemBars / displayCutout / ime — zero hardcoded status-bar or notch dp.',
      'Adapt across Window Size Classes (Compact 360-440dp Bottom Bar + ModalBottomSheet -> Medium/Expanded NavigationRail + List-Detail).',
      'Separate Theme.kt, Color.kt, Type.kt; wire LocalHapticFeedback, spring(), Shared Element Transitions, Pull-to-Refresh, Skeleton Shimmer, Predictive Back.',
      'Ship full @Preview suite: Light, Dark, Compact (360dp), Flagship 6.9" (440dp), Medium/Foldable, Font Scale 1.3f, showSystemUi = true.',
    ],
  },
  'ios-swiftui': {
    name: 'Native iOS (Xcode / SwiftUI / Apple HIG)',
    rules: [
      'Use safeAreaInset and restrict .ignoresSafeArea() exclusively to background fills/media — zero hardcoded Dynamic Island heights.',
      'Use NavigationStack with collapsible Large Titles, adaptive TabView/NavigationSplitView, .sheet + .presentationDetents([.medium, .large]), and .sensoryFeedback.',
      'Preserve Edge-Swipe Back, Dynamic Type accessibility scaling, Skeleton Shimmer, and Swipe-to-Undo across 6.1" and 6.9" Pro Max screens.',
      'Ship multi-context #Preview blocks: Light/Dark, Dynamic Type XXL, 6.9" Pro Max, Compact/Expanded.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Synthesis Engine
// ---------------------------------------------------------------------------
const domainIdx = new BM25Index(DOMAINS, (d) => `${d.category} ${d.keywords} ${d.motion}`);
const styleArchetypeIdx = new BM25Index(STYLE_ARCHETYPES, (s) => `${s.name} ${s.keywords} ${s.surfaceLanguage}`);
const paletteIdx = new BM25Index(PALETTES, (p) => `${p.name} ${p.keywords} ${p.mode}`);
const typoIdx = new BM25Index(TYPOGRAPHY, (t) => `${t.name} ${t.keywords} ${t.display} ${t.body}`);
const archIdx = new BM25Index(ARCHETYPES, (a) => `${a.name} ${a.keywords} ${a.structure}`);
const shaderIdx = new BM25Index(SHADERS, (s) => `${s.name} ${s.keywords} ${s.technique}`);

function byId(list, id) {
  return list.find((x) => x.id === id) || list[0];
}

function buildMultilingualTypography(typo, lang, strictCsp) {
  const normalizedLang = String(lang || 'multi').toLowerCase();
  const isStrictEnglishShort = normalizedLang === 'en' || normalizedLang === 'en-short';
  const displayLeading = isStrictEnglishShort ? '0.95' : '1.08';
  const displayLeadingRange = isStrictEnglishShort ? '0.94–0.98 (short English headlines only)' : '1.04–1.10 (multilingual/diacritic safe for IT/DE/FR/ES)';
  const displaySpecSafe = isStrictEnglishShort
    ? typo.displaySpec
    : typo.displaySpec.replace(/line-height\s+[0-9.\-]+/i, 'line-height 1.04-1.10 (diacritic-safe)');
  const fontDelivery = strictCsp
    ? 'Strict-CSP Offline-First: self-host WOFF2 fonts locally via @font-face or next/font/local (zero remote fonts.googleapis.com calls).'
    : typo.googleFonts;
  return {
    ...typo,
    langMode: normalizedLang,
    displayLeading,
    displayLeadingRange,
    displaySpec: displaySpecSafe,
    fontDelivery,
  };
}

export function synthesize(query, opts = {}) {
  const dHit = domainIdx.search(query, 1)[0];
  const domain = dHit.score > 0 ? dHit.item : DOMAINS[1];

  const saHit = styleArchetypeIdx.search(query, 1)[0];
  const styleArchetype = saHit.score >= 2.2 ? saHit.item : byId(STYLE_ARCHETYPES, domain.preferredStyleArchetype);

  let palette;
  if (opts.fromPalette) {
    palette = buildPaletteFromExtracted(opts.fromPalette);
  } else {
    const pHit = paletteIdx.search(query, 1)[0];
    const rawPalette = pHit.score >= 2.2 ? pHit.item : byId(PALETTES, domain.preferredPalette);
    palette = enrichPalette(rawPalette);
  }

  const tHit = typoIdx.search(query, 1)[0];
  const rawTypo = tHit.score >= 2.2 ? tHit.item : byId(TYPOGRAPHY, domain.preferredFont);
  const typography = buildMultilingualTypography(rawTypo, opts.lang, opts.strictCsp);

  const aHit = archIdx.search(query, 1)[0];
  const archetype = aHit.score >= 2.0 ? aHit.item : byId(ARCHETYPES, domain.preferredArchetype);

  const sHit = shaderIdx.search(query, 1)[0];
  const shader = sHit.score >= 2.0 ? sHit.item : byId(SHADERS, domain.preferredShader);

  const stackKey = opts.stack && STACKS[opts.stack] ? opts.stack : (
    /\b(?:android|compose|kotlin|material\s*3)\b/i.test(query) ? 'android-compose'
      : /\b(?:ios|swiftui|xcode|apple\s*hig|visionos)\b/i.test(query) ? 'ios-swiftui'
      : /\b(?:three|webgl|3d|glb|spline|r3f|iframe)\b/i.test(query) ? 'threejs'
      : /\b(?:gsap|lenis|scrub|scrolltrigger)\b/i.test(query) ? 'gsap-lenis'
      : /\b(?:framer|motion)\b/i.test(query) ? 'framer-motion'
      : /\b(?:next|nextjs)\b/i.test(query) ? 'nextjs'
      : 'react'
  );
  const stack = STACKS[stackKey];

  const allowPills = Boolean(
    opts.allowPills
    || domain.allowPills
    || stackKey === 'android-compose'
    || stackKey === 'ios-swiftui'
    || styleArchetype.id === 'expressive-consumer-playful'
    || /\b(?:pill|capsule|playful|cartoon|music\s+app|fitness\s+app|consumer\s+social|material\s*3|swiftui|visionos)\b/i.test(query),
  );
  const allowTelemetryData = Boolean(
    opts.allowTelemetryData
    || domain.allowTelemetryData
    || styleArchetype.id === 'high-density-telemetry'
    || /\b(?:aviation|maritime|logistics|medical|robotics|telemetry|cockpit|hmi|live\s+sports|flight|fleet|ecg)\b/i.test(query),
  );

  const cssVariables = [
    ':root {',
    `  --bg: ${palette.elevation.surface0.hex}; /* ${palette.elevation.surface0.oklch} */`,
    `  --surface-0: ${palette.elevation.surface0.hex};`,
    `  --surface-1: ${palette.elevation.surface1.hex}; /* ${palette.elevation.surface1.oklch} */`,
    `  --surface-2: ${palette.elevation.surface2.hex}; /* ${palette.elevation.surface2.oklch} */`,
    `  --surface-3: ${palette.elevation.surface3.hex}; /* ${palette.elevation.surface3.oklch} */`,
    `  --surface-4: ${palette.elevation.surface4.hex}; /* ${palette.elevation.surface4.oklch} */`,
    `  --ink: ${palette.tokens.inkPrimary.hex}; /* ${palette.tokens.inkPrimary.oklch} */`,
    `  --ink-secondary: ${palette.tokens.inkSecondary.hex};`,
    `  --muted: ${palette.tokens.inkMuted.hex};`,
    `  --border-subtle: ${palette.tokens.borderSubtle.hex};`,
    `  --border: ${palette.tokens.borderStrong.hex};`,
    `  --accent: ${palette.tokens.accent.hex}; /* ${palette.tokens.accent.oklch} */`,
    `  --accent-hover: ${palette.tokens.accentHover.hex};`,
    `  --accent-ink: ${palette.tokens.accentInk.hex};`,
    `  --accent-wash: ${palette.tokens.accentWash.hex};`,
    `  --ok: ${palette.semantic.ok}; --warn: ${palette.semantic.warn}; --danger: ${palette.semantic.danger};`,
    `  --chapter-alt-bg: ${palette.chapterAltBg}; --chapter-alt-ink: ${palette.chapterAltInk};`,
    `  --scroll-track: ${palette.scrollTrack}; --scroll-thumb: ${palette.scrollThumb}; --scroll-thumb-hover: ${palette.scrollThumbHover};`,
    `  /* Multilingual-safe display leading (${typography.displayLeadingRange}) */`,
    `  --display-leading: ${typography.displayLeading};`,
    '  /* Reversible Multi-Phone Continuum (5.4" 360px -> 6.1" 390px -> 6.9" 440px -> Desktop) */',
    '  --gutter: clamp(1rem, 4cqi, 3.5rem);',
    '  --section-space: clamp(3.5rem, 8svh, 7.5rem);',
    '}',
  ].join('\n');

  const scrollbarCss = [
    '/* Ergonomic Accessible Scrollbar (11px WebKit + Firefox thin, >= 3:1 thumb/track contrast) */',
    '@supports not selector(::-webkit-scrollbar) {',
    `  :root { scrollbar-width: thin; scrollbar-color: ${palette.scrollThumb} ${palette.scrollTrack}; }`,
    '}',
    '::-webkit-scrollbar { width: 11px; height: 11px; }',
    `::-webkit-scrollbar-track { background: ${palette.scrollTrack}; }`,
    `::-webkit-scrollbar-thumb { background: ${palette.scrollThumb}; border: 2px solid ${palette.scrollTrack}; }`,
    `::-webkit-scrollbar-thumb:hover { background: ${palette.scrollThumbHover}; }`,
  ].join('\n');

  const reversibleMobileMatrix = {
    compactPhone: '360x800 (5.4"-5.8" / 344x882 Fold Cover) -> 1-column stack, fluid clamp() type, >= 44px targets',
    standardPhone: '390x844 (6.1"-6.3") -> 1-column stack + horizontal snap carousels (>= 260px + peek), thumb-zone primary CTA',
    flagship69Phone: '440x956 / 430x932 (6.7"-6.9" Pro Max / S-Ultra) -> lower 42% one-hand thumb arc chrome, balanced @container (>= 410cqw) 2-up compact metric pairs ONLY when min-card >= 185px, zero hollow svh dead space',
    foldableLandscape: '768x1024 / 844x390 -> seamless container-query & ResizeObserver reversible reflow with zero lost scroll/canvas state',
  };

  const finishFlags = [`--radius ${domain.radiusScale}`, '--require-scrollbar'];
  if (allowPills) finishFlags.push('--allow-pills');
  if (allowTelemetryData) finishFlags.push('--allow-telemetry-data');
  if (opts.strictCsp) finishFlags.push('--strict-csp');

  return {
    project: opts.project || query,
    query,
    strictCsp: Boolean(opts.strictCsp),
    planCRecommended: domain.id === 'cinematic-3d-iframe-stage' || /\b(?:3d\s*iframe|iframe\s*3d|plan\s*c|spline\s*iframe)\b/i.test(query),
    domain: {
      id: domain.id,
      category: domain.category,
      radiusScale: domain.radiusScale,
      allowPills,
      allowTelemetryData,
      density: domain.density,
      motion: domain.motion,
      antiPatterns: domain.antiPatterns,
    },
    styleArchetype,
    palette,
    typography,
    archetype,
    shader,
    stack: { id: stackKey, ...stack },
    reversibleMobileMatrix,
    securityPolicy: {
      strictCsp: Boolean(opts.strictCsp),
      httpsAllowlist: opts.strictCsp ? [] : STRICT_HTTPS_ALLOWLIST,
      modeSummary: opts.strictCsp
        ? 'Offline-First Strict-CSP: bundle fonts, Three.js, Draco .glb, and procedural RoomEnvironment locally; zero remote CDN/iframe embeds (unpkg.com & cdn.jsdelivr.net blocked).'
        : 'Standard Free-OSS Mode: restrict external asset/3D fetches strictly to the 11-domain HTTPS allowlist (Khronos demo repo excluded; prefer local NPM @splinetool/viewer over CDN whenever a bundler exists).',
    },
    studioInvariants: {
      geometry: allowPills
        ? `Brand/Platform-Adaptive Geometry (--allow-pills enabled): native capsules/soft radii (${domain.radiusScale}px + capsules) unlocked for ${stackKey} / ${styleArchetype.name}.`
        : `Architectural Geometry (--radius ${domain.radiusScale}): crisp rectilinear buttons, underline/segmented tabs, and clean 1px structural borders (use --allow-pills only for Native M3/iOS, playful brands, or explicit user opt-in).`,
      copy: allowTelemetryData
        ? 'Domain-Authentic Telemetry Mode (--allow-telemetry-data): legitimate live operational metrics/coordinates/timestamps are welcome; keep copy free of fake placeholder codes (ID-0000, LDN-1736), decorative "//", or "LIVE PREVIEW" badges.'
        : 'Editorial Human Copy: clear user-facing labels and metrics; zero fake placeholder codes (ID-0000, LDN-1736), decorative "//", fake GPS, middot telemetry chains, or "LIVE PREVIEW" badges.',
      states: 'Invisible Engineering States: wire Skeleton Shimmer loading, empty recovery, error banners, and success feedback naturally in app state without visible debug state-switcher toolbars.',
      cssVariables,
      scrollbarCss,
    },
    recommendedFinishCommand: `node "<SKILL_DIR>/scripts/count-finish.mjs" ${finishFlags.join(' ')} <changed files or dirs>`,
  };
}

function formatMarkdown(bp) {
  const adjustmentLines = Array.isArray(bp.palette.adjustments) && bp.palette.adjustments.length
    ? bp.palette.adjustments.map((a) => `- **Lightness-Only Adjustment (Hue Preserved):** \`${a.token}\`: \`${a.originalHex} -> ${a.adjustedHex}\` (\`${a.originalContrast}:1 -> ${a.adjustedContrast}:1\`, min \`${a.minRequired}:1\`)`)
    : [];
  const exactLine = bp.palette.source === 'extracted-from-palette'
    ? [`- **Extracted Palette Preservation:** \`exactPreserved: ${bp.palette.exactPreserved}\` (bg/surface/ink/accent locked 1:1 from \`--from-palette\`)`, ...adjustmentLines]
    : [];

  return [
    `# Studio Design Intelligence Blueprint (v8.0.0) — ${bp.project}`,
    '',
    `- **Classified Domain:** ${bp.domain.category} (\`${bp.domain.id}\`)`,
    `- **Stylistic Archetype (Anti-Monoculture):** **${bp.styleArchetype.name}** (\`${bp.styleArchetype.id}\`) — ${bp.styleArchetype.surfaceLanguage}`,
    `- **PLAN C (Dual-Primary Real 3D Stage):** ${bp.planCRecommended ? '**RECOMMENDED** — load \`references/plan-c-3d-iframe-stage.md\`' : 'Not required (keep lean with standard PLAN 1–4)'}`,
    `- **Geometry Policy:** \`${bp.domain.radiusScale}\` px | Pills/Capsules: **${bp.domain.allowPills ? 'UNLOCKED (--allow-pills)' : 'ARCHITECTURAL DEFAULT (sharp/micro-radius)'}**`,
    `- **Telemetry Copy Policy:** **${bp.domain.allowTelemetryData ? 'LEGITIMATE DOMAIN TELEMETRY (--allow-telemetry-data)' : 'STRICT EDITORIAL COPY'}**`,
    `- **Security / CSP Mode:** ${bp.securityPolicy.modeSummary}`,
    `- **Density & Spacing:** ${bp.domain.density}`,
    `- **Motion Choreography:** ${bp.domain.motion}`,
    `- **Anti-Patterns to Avoid:** ${bp.domain.antiPatterns}`,
    '',
    `## Perceptual OKLCH Color System — ${bp.palette.name} (${bp.palette.mode} | 60-30-10 Verified)`,
    `- **Mathematical WCAG Contrast Proof:** Primary Ink/BG \`${bp.palette.contrast.inkOnBg}:1\` | Secondary Ink/BG \`${bp.palette.contrast.inkSecondaryOnBg}:1\` | Muted/BG \`${bp.palette.contrast.mutedOnBg}:1\` | Accent CTA \`${bp.palette.contrast.accentInkOnAccent}:1\` | Scrollbar Thumb/Track \`${bp.palette.contrast.scrollThumbOnTrack}:1\` | **Status:** ${bp.palette.contrast.wcagPass ? 'PASS (AAA/AA + >=3:1 Scrollbar)' : 'CHECK'}`,
    ...exactLine,
    '',
    `| Token Role | Hex | OKLCH |`,
    `| --- | --- | --- |`,
    `| Ground (\`--surface-0\` / \`--bg\`) | \`${bp.palette.elevation.surface0.hex}\` | \`${bp.palette.elevation.surface0.oklch}\` |`,
    `| Elevated 1 (\`--surface-1\`) | \`${bp.palette.elevation.surface1.hex}\` | \`${bp.palette.elevation.surface1.oklch}\` |`,
    `| Elevated 2 (\`--surface-2\`) | \`${bp.palette.elevation.surface2.hex}\` | \`${bp.palette.elevation.surface2.oklch}\` |`,
    `| Elevated 3 (\`--surface-3\`) | \`${bp.palette.elevation.surface3.hex}\` | \`${bp.palette.elevation.surface3.oklch}\` |`,
    `| Tinted Surface 4 (\`--surface-4\`) | \`${bp.palette.elevation.surface4.hex}\` | \`${bp.palette.elevation.surface4.oklch}\` |`,
    `| Primary Ink (\`--ink\`) | \`${bp.palette.tokens.inkPrimary.hex}\` | \`${bp.palette.tokens.inkPrimary.oklch}\` |`,
    `| Muted Ink (\`--muted\`) | \`${bp.palette.tokens.inkMuted.hex}\` | \`${bp.palette.tokens.inkMuted.oklch}\` |`,
    `| Hairline Borders (Subtle / Strong) | \`${bp.palette.tokens.borderSubtle.hex}\` / \`${bp.palette.tokens.borderStrong.hex}\` | \`${bp.palette.tokens.borderStrong.oklch}\` |`,
    `| Accent / Hover / Ink | \`${bp.palette.tokens.accent.hex}\` / \`${bp.palette.tokens.accentHover.hex}\` / \`${bp.palette.tokens.accentInk.hex}\` | \`${bp.palette.tokens.accent.oklch}\` |`,
    `| Split-Band Chapter Polarity Pair | \`${bp.palette.chapterAltBg}\` / \`${bp.palette.chapterAltInk}\` | Contrast \`${contrastRatio(bp.palette.chapterAltInk, bp.palette.chapterAltBg)}:1\` |`,
    `| Semantic (OK / Warn / Danger) | \`${bp.palette.semantic.ok}\` / \`${bp.palette.semantic.warn}\` / \`${bp.palette.semantic.danger}\` | Harmonized |`,
    '',
    `## Multilingual-Safe Editorial Typography — ${bp.typography.name} (lang: \`${bp.typography.langMode}\`)`,
    `- **Display:** ${bp.typography.display} — ${bp.typography.displaySpec} (Leading: \`${bp.typography.displayLeadingRange}\`)`,
    `- **Body:** ${bp.typography.body} — ${bp.typography.bodySpec}`,
    `- **Mono:** ${bp.typography.mono}`,
    `- **Font Delivery:** ${bp.typography.fontDelivery}`,
    '',
    `## Layout & Hero Archetype — ${bp.archetype.name}`,
    `- **Composition:** ${bp.archetype.structure}`,
    `- **Asset Strategy:** ${bp.archetype.assetPath}`,
    `- **Mobile Adaptation:** ${bp.archetype.mobileAdaptation}`,
    '',
    `## Reversible Multi-Phone Fluid Matrix (5.4" → 6.9" Flagship → Foldable/Desktop)`,
    `- **Compact (5.4"–5.8"):** ${bp.reversibleMobileMatrix.compactPhone}`,
    `- **Standard (6.1"–6.3"):** ${bp.reversibleMobileMatrix.standardPhone}`,
    `- **Flagship 6.9" (Pro Max / S-Ultra):** ${bp.reversibleMobileMatrix.flagship69Phone}`,
    `- **Foldable / Landscape:** ${bp.reversibleMobileMatrix.foldableLandscape}`,
    '',
    `## GPU Shader / Visual Surface — ${bp.shader.name}`,
    `- **Technique:** ${bp.shader.technique}`,
    `- **Performance Budget:** ${bp.shader.budget}`,
    '',
    `## Stack Craft Guardrails — ${bp.stack.name}`,
    ...bp.stack.rules.map((r) => `- ${r}`),
    '',
    `## Ready-to-Paste OKLCH Tokens & Ergonomic 11px Scrollbar CSS`,
    '```css',
    bp.studioInvariants.cssVariables,
    '',
    bp.studioInvariants.scrollbarCss,
    '```',
    '',
    `## Studio-Grade Craft & Verification`,
    `- **Geometry:** ${bp.studioInvariants.geometry}`,
    `- **Copy:** ${bp.studioInvariants.copy}`,
    `- **Technical States:** ${bp.studioInvariants.states}`,
    `- **Finish Gate CLI:** \`${bp.recommendedFinishCommand}\``,
  ].join('\n');
}

// ---------------------------------------------------------------------------
// CLI Argument Parser
// ---------------------------------------------------------------------------
function printHelp() {
  console.log(`Usage: node design-intel.mjs "<query>" [options]

Offline zero-dependency Studio Design Intelligence & Perceptual OKLCH Color Engine
(v8.0.0-open-source — Modular Zero-Shortcut Suite).
Preserves exact extracted site/UIZZE palettes 1:1 via --from-palette, or synthesizes
5 distinct stylistic archetypes, 60-30-10 OKLCH 5-step tonal palettes with WCAG proofs
(>=3:1 ergonomic 11px WebKit + Firefox thin scrollbar), multilingual-safe typography
(1.04-1.10 default; 0.95 only --lang en), brand-adaptive geometry, reversible 5.4"-6.9"
mobile matrices, 3D Dual-Primary archetypes, zero-dep WebGL shaders, and --strict-csp.

Options:
  --from-palette <csv>      Preserve exact extracted hex colors 1:1 without substituting
                            static presets: "<bg,surface,ink,muted,accent[,accentInk]>"
                            Derives OKLCH --surface-0..4, border, scrollbar, and auto
                            accentInk; adjusts ONLY muted (<4.5:1) or scrollThumb (<3:1)
                            lightness (preserving hue) if needed and logs exact delta
  --project <name>          Project name for blueprint header
  --domain <name>           all (default), style-archetype, palette, typography,
                            archetype, shader, stack
  --stack <id>              nextjs, react, html-tailwind, framer-motion, gsap-lenis,
                            threejs, android-compose, ios-swiftui
  --lang <code>             Language leading mode: multi (default, 1.04-1.10 safe for
                            IT/DE/FR/ES), it, de, fr, es, or en (tight 0.95 English display)
  --allow-pills             Force-unlock pill/capsule geometry in blueprint & finish gate
  --allow-telemetry-data    Enable legitimate domain telemetry in blueprint & finish gate
  --strict-csp              Enterprise Offline-First mode (local fonts/3D, zero remote CDNs)
  --contrast <fg,bg>        Compute exact WCAG 2.1 contrast ratio & OKLCH for 2 hex colors
  --limit <n>               Max matches for single-domain queries (default: 3)
  --json                    Output structured JSON
  --help, -h                Show this help

Examples:
  node scripts/design-intel.mjs "luxury watch atelier" --from-palette "#0E0D0B,#181613,#F5F1E8,#9C9488,#C9A25B"
  node scripts/design-intel.mjs "3d construction iframe scroll tower" --project "VIGA" --lang it
  node scripts/design-intel.mjs "music streaming app android" --stack android-compose
  node scripts/design-intel.mjs --domain style-archetype "warm luxury craft"
  node scripts/design-intel.mjs --contrast "#F2F0EB,#090A0D"`);
}

function isMain() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  const opts = {
    domain: 'all',
    stack: null,
    project: null,
    lang: 'multi',
    fromPalette: null,
    allowPills: false,
    allowTelemetryData: false,
    strictCsp: false,
    contrastPair: null,
    limit: 3,
    json: false,
  };
  const queryParts = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--json') opts.json = true;
    else if (a === '--allow-pills') opts.allowPills = true;
    else if (a === '--allow-telemetry-data') opts.allowTelemetryData = true;
    else if (a === '--strict-csp') opts.strictCsp = true;
    else if (a === '--from-palette' && args[i + 1]) opts.fromPalette = args[++i];
    else if (a === '--domain' && args[i + 1]) opts.domain = args[++i];
    else if (a === '--stack' && args[i + 1]) opts.stack = args[++i];
    else if (a === '--lang' && args[i + 1]) opts.lang = args[++i];
    else if (a === '--project' && args[i + 1]) opts.project = args[++i];
    else if (a === '--contrast' && args[i + 1]) opts.contrastPair = args[++i];
    else if (a === '--limit' && args[i + 1]) opts.limit = Math.max(1, Math.min(10, parseInt(args[++i], 10) || 3));
    else if (!a.startsWith('-')) queryParts.push(a);
  }

  if (opts.contrastPair) {
    const [fg, bg] = opts.contrastPair.split(',').map((s) => s.trim());
    if (!fg || !bg || !/^#[0-9a-f]{3,6}$/i.test(fg) || !/^#[0-9a-f]{3,6}$/i.test(bg)) {
      console.error('Error: --contrast expects two hex colors like "#F2F0EB,#090A0D".');
      process.exit(1);
    }
    const ratio = contrastRatio(fg, bg);
    const out = {
      fg,
      fgOklch: hexToOklch(fg).css,
      bg,
      bgOklch: hexToOklch(bg).css,
      contrastRatio: ratio,
      aaLarge: ratio >= 3.0,
      aaNormal: ratio >= 4.5,
      aaaNormal: ratio >= 7.0,
    };
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  const query = queryParts.join(' ').trim() || (opts.fromPalette ? 'extracted-site-dna' : '');
  if (!query) {
    console.error('Error: Please provide a search query (or pass --from-palette).');
    process.exit(1);
  }

  if (opts.domain !== 'all') {
    if (opts.domain === 'palette' && opts.fromPalette) {
      try {
        console.log(JSON.stringify(buildPaletteFromExtracted(opts.fromPalette), null, 2));
      } catch (err) {
        console.error(`Error: ${err.message}`);
        process.exit(1);
      }
      return;
    }
    const map = {
      'style-archetype': styleArchetypeIdx,
      style: styleArchetypeIdx,
      palette: paletteIdx,
      typography: typoIdx,
      archetype: archIdx,
      shader: shaderIdx,
    };
    if (opts.domain === 'stack') {
      const target = opts.stack && STACKS[opts.stack] ? { [opts.stack]: STACKS[opts.stack] } : STACKS;
      console.log(opts.json ? JSON.stringify(target, null, 2) : Object.entries(target).map(([k, v]) => `### ${k} — ${v.name}\n${v.rules.map((r) => `- ${r}`).join('\n')}`).join('\n\n'));
      return;
    }
    const idx = map[opts.domain];
    if (!idx) {
      console.error(`Unknown domain "${opts.domain}". Use: all, style-archetype, palette, typography, archetype, shader, stack.`);
      process.exit(1);
    }
    const hits = idx.search(query, opts.limit).map((h) => ({
      score: +h.score.toFixed(3),
      ...(opts.domain === 'palette'
        ? enrichPalette(h.item)
        : opts.domain === 'typography'
          ? buildMultilingualTypography(h.item, opts.lang, opts.strictCsp)
          : h.item),
    }));
    console.log(JSON.stringify(hits, null, 2));
    return;
  }

  try {
    const bp = synthesize(query, opts);
    console.log(opts.json ? JSON.stringify(bp, null, 2) : formatMarkdown(bp));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (isMain()) {
  main();
}
