#!/usr/bin/env node
// Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
// Live Site DNA Extractor — Exact 1:1 Computed Colors, Typography, Section Architecture & Motion
//
// Zero external dependencies. Safe to import in pure Node (zero top-level window/document access).
//
// ESM Exports:
//   extractSiteDna(opts)         — Self-contained browser extractor (pass to Playwright page.evaluate)
//   getSiteDnaExtractorSource()  — Pure JS arrow-function source for Playwright MCP browser_evaluate
//
// CLI Usage:
//   node extract-site-dna.mjs --print-extractor   # Print pure JS arrow fn async () => { ... }
//   node extract-site-dna.mjs --help | -h         # Show this help

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Self-contained Live Site DNA Extractor.
 * Pass directly to Playwright `page.evaluate(extractSiteDna)` or emit via `--print-extractor`
 * for Playwright MCP `browser_evaluate`.
 *
 * Extracts in a single 0% -> 100% pass:
 *   1. Exact computed CSS colors (#RRGGBB) for bg, surface, ink, muted, border, accent (+ :root CSS vars)
 *   2. Real loaded fonts (document.fonts) & computed typography for h1, h2, body, cta, nav
 *   3. Section-by-section structure (sections[]) skipping fixed z-index >= 50 overlays/cookie banners
 *   4. Animations, sticky sections, @keyframes, CSS scroll-timeline, and active 3D/motion runtimes
 */
export const extractSiteDna = async () => {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if a remote font face rejects
    }
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // --- Color normalization helpers (exact rgb()/rgba()/oklch()/color() -> #RRGGBB) ---
  let colorCanvasCtx = null;
  const getColorCanvasCtx = () => {
    if (colorCanvasCtx) return colorCanvasCtx;
    try {
      const c = document.createElement('canvas');
      c.width = 1;
      c.height = 1;
      colorCanvasCtx = c.getContext('2d', { willReadFrequently: true });
    } catch {
      colorCanvasCtx = null;
    }
    return colorCanvasCtx;
  };

  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const rgbToHex = (r, g, b) => '#'
    + [clampByte(r), clampByte(g), clampByte(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();

  const parseColor = (raw) => {
    if (!raw || typeof raw !== 'string') return null;
    const s = raw.trim();
    if (!s || s === 'transparent' || s === 'none' || s === 'inherit' || s === 'initial' || s === 'unset') {
      return null;
    }
    const hexMatch = s.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
    if (hexMatch) {
      let h = hexMatch[1];
      if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
      const r = Number.parseInt(h.slice(0, 2), 16);
      const g = Number.parseInt(h.slice(2, 4), 16);
      const b = Number.parseInt(h.slice(4, 6), 16);
      const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
      if (a <= 0.01) return null;
      return { r, g, b, a, hex: rgbToHex(r, g, b) };
    }
    // Classic comma syntax: rgb(r, g, b) / rgba(r, g, b, a)
    const rgbaComma = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+%?))?\s*\)$/i);
    if (rgbaComma) {
      const r = parseFloat(rgbaComma[1]);
      const g = parseFloat(rgbaComma[2]);
      const b = parseFloat(rgbaComma[3]);
      let a = 1;
      if (rgbaComma[4] !== undefined) {
        a = rgbaComma[4].endsWith('%') ? parseFloat(rgbaComma[4]) / 100 : parseFloat(rgbaComma[4]);
      }
      if (!Number.isFinite(a) || a <= 0.01) return null;
      return { r, g, b, a, hex: rgbToHex(r, g, b) };
    }
    // CSS Color 4 space syntax: rgb(r g b / a)
    const rgbaSpace = s.match(/^rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i);
    if (rgbaSpace) {
      const r = parseFloat(rgbaSpace[1]);
      const g = parseFloat(rgbaSpace[2]);
      const b = parseFloat(rgbaSpace[3]);
      let a = 1;
      if (rgbaSpace[4] !== undefined) {
        a = rgbaSpace[4].endsWith('%') ? parseFloat(rgbaSpace[4]) / 100 : parseFloat(rgbaSpace[4]);
      }
      if (!Number.isFinite(a) || a <= 0.01) return null;
      return { r, g, b, a, hex: rgbToHex(r, g, b) };
    }
    // Modern oklch(), oklab(), lab(), lch(), hsl(), color(...) via 1x1 canvas pixel readback
    const ctx = getColorCanvasCtx();
    if (ctx) {
      try {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.fillStyle = s;
        ctx.fillRect(0, 0, 1, 1);
        const px = ctx.getImageData(0, 0, 1, 1).data;
        const a = px[3] / 255;
        if (a <= 0.01) return null;
        return { r: px[0], g: px[1], b: px[2], a, hex: rgbToHex(px[0], px[1], px[2]) };
      } catch {
        return null;
      }
    }
    return null;
  };

  const srgbToLin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };

  const luminanceOf = (c) => 0.2126 * srgbToLin(c.r) + 0.7152 * srgbToLin(c.g) + 0.0722 * srgbToLin(c.b);

  const contrastOf = (c1, c2) => {
    const l1 = luminanceOf(c1);
    const l2 = luminanceOf(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const chromaOf = (c) => {
    const max = Math.max(c.r, c.g, c.b) / 255;
    const min = Math.min(c.r, c.g, c.b) / 255;
    return max - min;
  };

  const colorDist = (c1, c2) => Math.hypot(c1.r - c2.r, c1.g - c2.g, c1.b - c2.b);

  const isOverlayOrCookieBanner = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const cs = getComputedStyle(el);
    const z = Number.parseInt(cs.zIndex, 10);
    if (cs.position === 'fixed' && Number.isFinite(z) && z >= 50) return true;
    const ident = `${el.id || ''} ${typeof el.className === 'string' ? el.className : ''} ${el.getAttribute('aria-label') || ''}`.toLowerCase();
    if (cs.position === 'fixed' && /\b(?:cookie|consent|onetrust|cookiebot|gdpr|privacy-banner|cmp)\b/.test(ident)) {
      return true;
    }
    return false;
  };

  const isInsideFixedHighZ = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement) {
      if (isOverlayOrCookieBanner(cur)) return true;
      cur = cur.parentElement;
    }
    return false;
  };

  const isElementVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.02) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };

  const resolveEffectiveBg = (el, fallbackColor) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const parsed = parseColor(getComputedStyle(cur).backgroundColor);
      if (parsed && parsed.a >= 0.75) return parsed;
      cur = cur.parentElement;
    }
    return fallbackColor;
  };

  // --- Step 0: Smooth 0% -> 100% scroll pass so lazy sections, fonts, and scroll triggers load ---
  const initialScrollY = window.scrollY;
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const steps = 10;
  let reachedPct = 0;
  for (let i = 0; i <= steps; i += 1) {
    const targetY = Math.round((maxScroll() * i) / steps);
    window.scrollTo({ top: targetY, behavior: 'instant' });
    await sleep(90);
    const curMax = maxScroll();
    reachedPct = curMax <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / curMax) * 100));
  }
  // Return to top cleanly so post-extraction captures start at 0%
  window.scrollTo({ top: initialScrollY, behavior: 'instant' });
  await sleep(60);

  // --- 1. Exact Computed Colors & :root CSS Custom Properties ---
  const rootColorVars = {};
  for (const sheet of [...document.styleSheets]) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!rules) continue;
    for (const rule of [...rules]) {
      if (rule.type === 1 && rule.selectorText && /:root|html|body/i.test(rule.selectorText) && rule.style) {
        for (let i = 0; i < rule.style.length; i += 1) {
          const prop = rule.style[i];
          if (!prop || !prop.startsWith('--')) continue;
          const computedVal = getComputedStyle(document.documentElement).getPropertyValue(prop).trim()
            || rule.style.getPropertyValue(prop).trim();
          const parsed = parseColor(computedVal);
          if (parsed) {
            rootColorVars[prop] = { hex: parsed.hex, raw: computedVal };
          }
        }
      }
    }
  }

  const bodyBg = parseColor(getComputedStyle(document.body).backgroundColor)
    || parseColor(getComputedStyle(document.documentElement).backgroundColor)
    || { r: 255, g: 255, b: 255, a: 1, hex: '#FFFFFF' };

  const addVote = (map, color, weight = 1) => {
    if (!color) return;
    const prev = map.get(color.hex) || { color, weight: 0 };
    prev.weight += weight;
    map.set(color.hex, prev);
  };

  const surfaceVotes = new Map();
  const inkVotes = new Map();
  const mutedVotes = new Map();
  const borderVotes = new Map();
  const accentVotes = new Map();

  // Sample recurring surfaces
  for (const el of document.querySelectorAll('section, article, aside, main > div, [class*="card"], [class*="surface"], [class*="panel"], [class*="box"], [class*="tile"], footer, header')) {
    if (!isElementVisible(el) || isInsideFixedHighZ(el)) continue;
    const cs = getComputedStyle(el);
    const bg = parseColor(cs.backgroundColor);
    const r = el.getBoundingClientRect();
    if (bg && bg.a >= 0.7 && colorDist(bg, bodyBg) >= 8 && chromaOf(bg) < 0.35) {
      addVote(surfaceVotes, bg, Math.min(10, Math.max(1, Math.round((r.width * r.height) / 40000))));
    }
    for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
      const bw = parseFloat(cs[`border${side}Width`] || '0');
      if (bw > 0) {
        const bc = parseColor(cs[`border${side}Color`]);
        if (bc && colorDist(bc, bodyBg) >= 6) addVote(borderVotes, bc, 1);
      }
    }
  }

  // Sample primary & muted text colors
  for (const el of document.querySelectorAll('h1, h2, h3, p, li, body')) {
    if (!isElementVisible(el) || isInsideFixedHighZ(el)) continue;
    const text = (el.innerText || '').trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color);
    if (!fg) continue;
    const tag = el.tagName.toLowerCase();
    const w = tag === 'h1' ? 8 : tag === 'h2' ? 5 : tag === 'h3' ? 3 : 1;
    addVote(inkVotes, fg, w);
  }

  const sortedInks = [...inkVotes.values()].sort((a, b) => b.weight - a.weight);
  const bodyColor = parseColor(getComputedStyle(document.body).color);
  const inkColor = sortedInks[0]?.color || bodyColor || (luminanceOf(bodyBg) < 0.25
    ? { r: 242, g: 242, b: 242, a: 1, hex: '#F2F2F2' }
    : { r: 17, g: 17, b: 17, a: 1, hex: '#111111' });

  for (const el of document.querySelectorAll('p, small, figcaption, time, label, footer a, nav a, [class*="muted"], [class*="sub"], [class*="desc"], [class*="caption"], [class*="meta"]')) {
    if (!isElementVisible(el) || isInsideFixedHighZ(el)) continue;
    const fg = parseColor(getComputedStyle(el).color);
    if (!fg) continue;
    if (fg.hex === inkColor.hex || colorDist(fg, inkColor) < 16) continue;
    if (contrastOf(fg, bodyBg) < 2.2) continue;
    const cls = typeof el.className === 'string' ? el.className.toLowerCase() : '';
    const bonus = /muted|sub|desc|caption|secondary|meta/.test(cls) ? 4 : 1;
    if (chromaOf(fg) < 0.28) addVote(mutedVotes, fg, bonus);
  }

  const sortedMuted = [...mutedVotes.values()].sort((a, b) => b.weight - a.weight);
  const mutedColor = sortedMuted[0]?.color || sortedInks.find((v) => v.color.hex !== inkColor.hex && chromaOf(v.color) < 0.28)?.color || inkColor;

  // Sample primary CTA / active link accent
  let primaryCtaEl = null;
  let primaryCtaBestScore = -1;
  for (const el of document.querySelectorAll('a, button, [role="button"], input[type="submit"]')) {
    if (!isElementVisible(el) || isInsideFixedHighZ(el)) continue;
    const label = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim();
    if (!label || label.length > 60) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bg = parseColor(cs.backgroundColor);
    const fg = parseColor(cs.color);
    const cls = `${el.id || ''} ${typeof el.className === 'string' ? el.className : ''}`.toLowerCase();
    const inHeroOrMain = Boolean(el.closest('main, section, header'));
    const hasButtonShape = r.height >= 30 && r.width >= 60 && bg && colorDist(bg, bodyBg) >= 18;

    let ctaScore = 0;
    if (hasButtonShape) ctaScore += 4;
    if (/\b(?:cta|primary|btn-primary|hero|action|submit|buy|start|book|demo|contact|get)\b/.test(cls)) ctaScore += 4;
    if (bg && chromaOf(bg) >= 0.16) ctaScore += 5;
    if (inHeroOrMain) ctaScore += 1;

    if (ctaScore > primaryCtaBestScore) {
      primaryCtaBestScore = ctaScore;
      primaryCtaEl = el;
    }

    if (bg && bg.a >= 0.7 && colorDist(bg, bodyBg) >= 20 && bg.hex !== inkColor.hex) {
      const ch = chromaOf(bg);
      addVote(accentVotes, bg, ch >= 0.14 ? 8 + ch * 10 : 2);
    } else if (fg && chromaOf(fg) >= 0.20 && fg.hex !== inkColor.hex && fg.hex !== bodyBg.hex) {
      addVote(accentVotes, fg, 3 + chromaOf(fg) * 8);
    }
  }

  // Also check CSS :root variables named accent/primary/brand
  for (const [prop, info] of Object.entries(rootColorVars)) {
    if (/accent|primary|brand/i.test(prop)) {
      const c = parseColor(info.hex);
      if (c && colorDist(c, bodyBg) >= 20) addVote(accentVotes, c, chromaOf(c) >= 0.12 ? 7 : 2);
    }
  }

  const sortedSurfaces = [...surfaceVotes.values()].sort((a, b) => b.weight - a.weight);
  const sortedBorders = [...borderVotes.values()].sort((a, b) => b.weight - a.weight);
  const sortedAccents = [...accentVotes.values()].sort((a, b) => b.weight - a.weight);

  const surfaceColor = sortedSurfaces[0]?.color || bodyBg;
  const borderColor = sortedBorders[0]?.color || mutedColor;
  const primaryCtaBg = primaryCtaEl ? parseColor(getComputedStyle(primaryCtaEl).backgroundColor) : null;
  const primaryCtaFg = primaryCtaEl ? parseColor(getComputedStyle(primaryCtaEl).color) : null;
  const accentColor = (primaryCtaBg && chromaOf(primaryCtaBg) >= 0.14 && colorDist(primaryCtaBg, bodyBg) >= 20)
    ? primaryCtaBg
    : (sortedAccents[0]?.color || primaryCtaBg || inkColor);

  const accentInkColor = (primaryCtaBg && accentColor.hex === primaryCtaBg.hex && primaryCtaFg)
    ? primaryCtaFg
    : (luminanceOf(accentColor) > 0.36
      ? { r: 9, g: 10, b: 13, a: 1, hex: '#090A0D' }
      : { r: 248, g: 248, b: 246, a: 1, hex: '#F8F8F6' });

  const colors = {
    bg: bodyBg.hex,
    surface: surfaceColor.hex,
    ink: inkColor.hex,
    muted: mutedColor.hex,
    border: borderColor.hex,
    accent: accentColor.hex,
    accentInk: accentInkColor.hex,
    mode: luminanceOf(bodyBg) < 0.25 ? 'dark' : 'light',
    fromPaletteArg: `${bodyBg.hex},${surfaceColor.hex},${inkColor.hex},${mutedColor.hex},${accentColor.hex},${accentInkColor.hex}`,
    rootCssVariables: rootColorVars,
  };

  // --- 2. Real Typography ---
  const loadedFontSet = new Map();
  if (document.fonts) {
    for (const f of document.fonts) {
      if (f.status === 'loaded') {
        const family = String(f.family || '').replace(/^["']|["']$/g, '');
        const key = `${family}|${f.weight}|${f.style}`;
        if (!loadedFontSet.has(key)) {
          loadedFontSet.set(key, { family, weight: f.weight, style: f.style });
        }
      }
    }
  }

  const readTypo = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color);
    return {
      tag: el.tagName.toLowerCase(),
      sampleText: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 80),
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      textTransform: cs.textTransform,
      colorHex: fg ? fg.hex : null,
    };
  };

  const firstVisible = (selector) => [...document.querySelectorAll(selector)]
    .find((el) => isElementVisible(el) && !isInsideFixedHighZ(el)) || null;

  const typography = {
    loadedFonts: [...loadedFontSet.values()],
    h1: readTypo(firstVisible('h1')),
    h2: readTypo(firstVisible('h2')),
    body: readTypo(firstVisible('main p, article p, section p') || document.body),
    cta: readTypo(primaryCtaEl || firstVisible('main a, main button, header a, header button')),
    nav: readTypo(firstVisible('nav a, header nav a, header a')),
  };

  // --- 3. Section-by-Section Structure (sections[]) ---
  const skipTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'LINK', 'META', 'SVG']);
  const collectTopSections = () => {
    const main = document.querySelector('main');
    const out = [];
    const header = firstVisible('body > header, header');
    if (header && !isOverlayOrCookieBanner(header)) out.push(header);

    const pickChildren = (container) => [...container.children].filter(
      (el) => !skipTags.has(el.tagName) && isElementVisible(el) && !isOverlayOrCookieBanner(el)
    );

    let core = main ? pickChildren(main) : pickChildren(document.body);
    // Unwrap a single page wrapper div (e.g. #__next, #root, #app, .wrapper)
    let unwrapGuard = 0;
    while (core.length === 1 && core[0].children.length >= 2 && unwrapGuard < 4) {
      const next = pickChildren(core[0]);
      if (next.length >= 2) {
        core = next;
        unwrapGuard += 1;
      } else {
        break;
      }
    }

    for (const el of core) {
      if (!out.includes(el)) out.push(el);
    }

    const footer = firstVisible('body > footer, footer');
    if (footer && !isOverlayOrCookieBanner(footer) && !out.includes(footer)) out.push(footer);
    return out;
  };

  const inspectLayoutMetrics = (sectionEl) => {
    const cs = getComputedStyle(sectionEl);
    let display = cs.display;
    let gridTemplateColumns = cs.gridTemplateColumns || 'none';
    let maxWidth = cs.maxWidth || 'none';

    // If outer band is a full-bleed block wrapper, inspect its primary inner layout container
    if (display === 'block' || maxWidth === 'none') {
      const innerCandidates = [...sectionEl.querySelectorAll(':scope > div, :scope > .container, :scope > [class*="container"], :scope > [class*="inner"], :scope > [class*="grid"]')].slice(0, 6);
      for (const inner of innerCandidates) {
        if (!isElementVisible(inner)) continue;
        const ics = getComputedStyle(inner);
        if (maxWidth === 'none' && ics.maxWidth && ics.maxWidth !== 'none') maxWidth = ics.maxWidth;
        if (display === 'block' && (ics.display.includes('grid') || ics.display.includes('flex'))) {
          display = ics.display;
          if (ics.gridTemplateColumns && ics.gridTemplateColumns !== 'none') {
            gridTemplateColumns = ics.gridTemplateColumns;
          }
        }
      }
    }
    return { display, gridTemplateColumns, maxWidth };
  };

  const rawSections = collectTopSections();
  const sections = rawSections.map((el, idx) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bg = resolveEffectiveBg(el, bodyBg);
    const layout = inspectLayoutMetrics(el);
    const headingEl = [...el.querySelectorAll('h1, h2, h3')].find(isElementVisible);
    const ctaLabels = [...new Set(
      [...el.querySelectorAll('a, button, [role="button"]')]
        .filter((c) => isElementVisible(c) && !isInsideFixedHighZ(c))
        .map((c) => (c.innerText || c.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '))
        .filter((t) => t.length > 0 && t.length <= 50)
    )].slice(0, 8);

    const hasMedia = [...el.querySelectorAll('img, picture, svg')].some((m) => {
      if (!isElementVisible(m)) return false;
      const mr = m.getBoundingClientRect();
      return mr.width >= 80 || mr.height >= 80;
    });
    const hasCanvas = Boolean(el.querySelector('canvas'));
    const hasSpline = Boolean(
      el.querySelector('spline-viewer')
      || [...el.querySelectorAll('iframe')].some((f) => /spline\.design/i.test(f.getAttribute('src') || ''))
    );
    const hasVideo = Boolean(el.querySelector('video'));

    return {
      index: idx + 1,
      tag: el.tagName.toLowerCase(),
      heightPx: Math.round(r.height),
      bgHex: bg.hex,
      paddingTop: cs.paddingTop,
      paddingBottom: cs.paddingBottom,
      display: layout.display,
      gridTemplateColumns: layout.gridTemplateColumns,
      maxWidth: layout.maxWidth,
      headingText: headingEl ? (headingEl.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120) : '',
      ctaLabels,
      hasMedia,
      hasCanvas,
      hasSpline,
      hasVideo,
    };
  });

  // --- 4. Animations & Motion Signatures (motion) ---
  const stickyElements = [];
  const animationNames = new Set();
  const transitionTimingFunctions = new Set();
  const transitionDurations = new Set();
  let animatedElementsCount = 0;
  let transitionedElementsCount = 0;
  let hasInlineScrollTimeline = false;

  const allVisibleEls = [...document.querySelectorAll('body *')].slice(0, 1500);
  for (const el of allVisibleEls) {
    if (!isElementVisible(el) || isInsideFixedHighZ(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'sticky' && stickyElements.length < 15) {
      const r = el.getBoundingClientRect();
      stickyElements.push({
        tag: el.tagName.toLowerCase(),
        top: cs.top,
        heightPx: Math.round(r.height),
        id: el.id || null,
      });
    }
    if (cs.animationName && cs.animationName !== 'none') {
      animatedElementsCount += 1;
      for (const name of cs.animationName.split(',')) {
        const clean = name.trim();
        if (clean && clean !== 'none') animationNames.add(clean);
      }
    }
    if (cs.transitionDuration && cs.transitionDuration !== '0s') {
      const nonZero = cs.transitionDuration.split(',').some((d) => parseFloat(d) > 0);
      if (nonZero) {
        transitionedElementsCount += 1;
        if (transitionDurations.size < 10) transitionDurations.add(cs.transitionDuration);
        if (transitionTimingFunctions.size < 10 && cs.transitionTimingFunction) {
          transitionTimingFunctions.add(cs.transitionTimingFunction);
        }
      }
    }
    if (cs.animationTimeline && cs.animationTimeline !== 'auto' && cs.animationTimeline !== 'none') {
      hasInlineScrollTimeline = true;
    }
  }

  const keyframesNames = new Set();
  let cssScrollTimelineRule = false;
  for (const sheet of [...document.styleSheets]) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!rules) continue;
    for (const rule of [...rules]) {
      if (rule.type === 7 && rule.name) {
        keyframesNames.add(rule.name);
      } else if (rule.cssText && /animation-timeline\s*:\s*(?:scroll|view)\(|@scroll-timeline/i.test(rule.cssText)) {
        cssScrollTimelineRule = true;
      }
    }
  }

  const canvases = [...document.querySelectorAll('canvas')];
  const hasWebglCanvas = canvases.some((c) => {
    if (c.dataset?.engine && /three|webgl|babylon|playcanvas/i.test(c.dataset.engine)) return true;
    try {
      return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      return false;
    }
  }) || Boolean(document.querySelector('spline-viewer'));

  const motion = {
    stickyElements,
    animatedElementsCount,
    animationNames: [...animationNames].slice(0, 25),
    transitionedElementsCount,
    transitionDurations: [...transitionDurations],
    transitionTimingFunctions: [...transitionTimingFunctions],
    keyframesCount: keyframesNames.size,
    keyframesNames: [...keyframesNames].slice(0, 30),
    runtimes: {
      splineViewer: Boolean(document.querySelector('spline-viewer')),
      webglCanvas: hasWebglCanvas,
      canvasCount: canvases.length,
      lenis: Boolean(
        window.Lenis
        || window.lenis
        || document.documentElement.classList.contains('lenis')
        || document.querySelector('[data-lenis-prevent]')
      ),
      gsap: Boolean(window.gsap || window.ScrollTrigger || document.querySelector('.pin-spacer')),
      scrollTrigger: Boolean(window.ScrollTrigger || document.querySelector('.pin-spacer')),
      cssScrollTimeline: hasInlineScrollTimeline || cssScrollTimelineRule,
    },
  };

  return {
    url: window.location.href,
    title: document.title,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    documentHeightPx: document.documentElement.scrollHeight,
    scrollProgressPct: reachedPct,
    colors,
    typography,
    sectionCount: sections.length,
    sections,
    motion,
  };
};

/**
 * Returns a pure, self-contained JS arrow function string (`async () => { ... }`)
 * with zero `export` keywords, ready for Playwright MCP `browser_evaluate`.
 */
export function getSiteDnaExtractorSource() {
  return extractSiteDna.toString();
}

function printHelp() {
  process.stdout.write(`Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite")
Live Site DNA Extractor — Exact 1:1 Colors, Typography, Section Structure & Motion.
Zero external dependencies. Safe to import in pure Node (no top-level window/document access).

Usage:
  node extract-site-dna.mjs --print-extractor   Print pure self-contained JS arrow fn
                                                (async () => { ... }) for Playwright MCP
                                                browser_evaluate (zero export keyword)
  node extract-site-dna.mjs --help | -h         Show this help

ESM Imports:
  import {
    extractSiteDna,
    getSiteDnaExtractorSource,
  } from './scripts/extract-site-dna.mjs';

Workflow Tip:
  Feed extracted colors.fromPaletteArg directly into design-intel.mjs:
    node scripts/design-intel.mjs "<domain>" --from-palette "<bg,surface,ink,muted,accent[,accentInk]>"
`);
}

function isMain() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

if (isMain()) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exitCode = 0;
  } else if (args.includes('--print-extractor')) {
    process.stdout.write(`${getSiteDnaExtractorSource()}\n`);
    process.exitCode = 0;
  } else {
    printHelp();
    process.exitCode = 1;
  }
}
