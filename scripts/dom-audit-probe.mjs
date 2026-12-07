#!/usr/bin/env node
// Anti UI Slop v8.0.0-open-source ("Modular Zero-Shortcut Suite") — Single Source of Truth for Playwright Computed-DOM
// Finish Audit, R12 Real 3D Render Proof (Network Asset Gate + GPU Compositor Screenshot),
// R13 Smart Anti-False-Positive Overlap Filter, and Accessibility Tree Summary.
//
// Zero external dependencies. Safe to import in pure Node (no top-level window/document access).
//
// ESM Exports:
//   runComputedDomAudit(opts)      — Self-contained browser audit function (pass to page.evaluate)
//   getComputedDomAuditSource()    — Pure JS arrow-function source for Playwright MCP browser_evaluate
//   verifyReal3dRender(page, opts) — Playwright-side R12 2-step Real 3D Render Proof
//
// CLI Usage:
//   node dom-audit-probe.mjs --print-dom-probe   # Print pure JS arrow fn for browser_evaluate
//   node dom-audit-probe.mjs --print-r12-probe   # Print verifyReal3dRender fn for Playwright
//   node dom-audit-probe.mjs --help | -h         # Show this help

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Self-contained Studio-Grade Computed-DOM Finish Audit Function.
 * Pass directly to Playwright `page.evaluate(runComputedDomAudit, opts)` or print via
 * `--print-dom-probe` for Playwright MCP `browser_evaluate`.
 *
 * Options:
 *   - allowPills (boolean): unlock pill/capsule geometry (Native M3/SwiftUI, playful, opt-in)
 *   - allowTelemetryData (boolean): allow legitimate live operational telemetry
 */
export const runComputedDomAudit = async (opts = {}) => {
  const allowPills = Boolean(opts?.allowPills);
  const allowTelemetryData = Boolean(opts?.allowTelemetryData);
  if (document.fonts?.ready) await document.fonts.ready;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const horizontalOverflowPx = Math.max(0, document.documentElement.scrollWidth - vw);
  const scrollPct = Math.round((window.scrollY / Math.max(1, document.documentElement.scrollHeight - vh)) * 100);

  const inspectAncestors = (el) => {
    let cur = el;
    let effectiveOpacity = 1;
    let hiddenByDom = false;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true' || cur.hasAttribute('inert')) {
        hiddenByDom = true;
        break;
      }
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden') {
        hiddenByDom = true;
        break;
      }
      const op = parseFloat(cs.opacity || '1');
      effectiveOpacity *= Number.isFinite(op) ? op : 1;
      cur = cur.parentElement;
    }
    return { hiddenByDom, effectiveOpacity };
  };

  const getClippedRect = (el) => {
    const r = el.getBoundingClientRect();
    let left = r.left;
    let right = r.right;
    let top = r.top;
    let bottom = r.bottom;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (getComputedStyle(cur).position === 'fixed') break;
      const parent = cur.parentElement;
      if (!parent || parent === document.body || parent === document.documentElement) break;
      const pcs = getComputedStyle(parent);
      const pr = parent.getBoundingClientRect();
      if (/hidden|clip|scroll|auto/.test(pcs.overflowX)) {
        left = Math.max(left, pr.left);
        right = Math.min(right, pr.right);
      }
      if (/hidden|clip|scroll|auto/.test(pcs.overflowY)) {
        top = Math.max(top, pr.top);
        bottom = Math.min(bottom, pr.bottom);
      }
      cur = parent;
    }
    const width = Math.max(0, right - left);
    const height = Math.max(0, bottom - top);
    return { left, right, top, bottom, width, height };
  };

  const visible = (el) => {
    const r = getClippedRect(el);
    if (r.width < 1 || r.height < 1) return false;
    const { hiddenByDom, effectiveOpacity } = inspectAncestors(el);
    return !hiddenByDom && effectiveOpacity > 0.05;
  };

  // 1. Broken images
  const brokenImages = [...document.querySelectorAll('img')]
    .filter((img) => visible(img) && (!img.complete || img.naturalWidth === 0))
    .map((img) => img.getAttribute('src') || '(no src)');

  // 2. Inert controls & empty unlabeled buttons
  const inertControls = [...document.querySelectorAll('a[href="#"], a[href=""], button:empty')]
    .filter((el) => visible(el) && !(el.tagName === 'BUTTON' && (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title'))))
    .map((el) => ({ tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40) }));

  // 3. Touch targets (< 44x44px on narrow viewports)
  const smallTargets = vw <= 480 ? [...document.querySelectorAll('a,button,input,select,textarea,[role="button"],[role="tab"]')]
    .filter(visible)
    .map((el) => ({ tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width < 44 || r.height < 44)
    .map(({ tag, text, r }) => `${tag}("${text}") ${Math.round(r.width)}x${Math.round(r.height)}`)
    .slice(0, 15) : [];

  // 4. Pill Geometry Detector (honors --allow-pills opt-in for Native/Playful/Existing Capsule Systems)
  const parseRgbaAlpha = (s) => {
    if (!s || s === 'transparent') return 0;
    const m = s.match(/rgba?\(\d+,\s*\d+,\s*\d+(?:,\s*([\d.]+))?\)/);
    return m ? (m[1] === undefined ? 1 : parseFloat(m[1])) : 0;
  };
  const pillControls = [];
  const radii = new Set();
  const circularWhitelistRe = /\b(?:avatar|profile-?pic|status-?dot|indicator-?dot|spinner|loader|radio|switch-?thumb|toggle-?thumb|knob|dot)\b/i;
  for (const el of document.querySelectorAll('*')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const rawBr = cs.borderTopLeftRadius || '0px';
    const br = rawBr.endsWith('%') ? (parseFloat(rawBr) / 100) * Math.min(r.width, r.height) : parseFloat(rawBr);
    if (br > 0 && Number.isFinite(br)) radii.add(br >= 999 ? 9999 : Math.round(br));
    if (allowPills) continue;

    const isInteractive = el.matches('button, a, [role="button"], [role="tab"]');
    const isBadgeLike = el.matches('.badge, .chip, .tag, .pill')
      || (el.matches('span, div, li, label')
        && r.height >= 14 && r.height <= 80 && r.width <= vw * 0.85
        && (parseRgbaAlpha(cs.backgroundColor) > 0.02 || parseFloat(cs.borderTopWidth) > 0 || (cs.backdropFilter && cs.backdropFilter !== 'none'))
        && (el.innerText || '').trim().length > 0 && (el.innerText || '').trim().length <= 60);

    if (!isInteractive && !isBadgeLike) continue;
    const cls = typeof el.className === 'string' ? el.className : '';
    const isNonControlCircle = !isInteractive && (
      el.tagName === 'IMG'
      || (Math.abs(r.width - r.height) <= 4 && (r.width <= 18 || circularWhitelistRe.test(cls)))
    );
    if (isNonControlCircle) continue;

    const isExtremeRadius = br >= 999;
    const isCapsulePill = br >= r.height * 0.45 && r.width > r.height * 1.2 && br >= 8;
    const isCircularButton = isInteractive && br >= Math.min(r.width, r.height) * 0.48 && r.width >= 20;
    if ((isExtremeRadius || isCapsulePill || isCircularButton) && pillControls.length < 15) {
      pillControls.push({
        tag: el.tagName,
        text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30),
        size: `${Math.round(r.width)}x${Math.round(r.height)}`,
        br: Math.round(br),
      });
    }
  }

  // 5. Cross-Browser Ergonomic Custom Scrollbar + Forced-Colors Focus Stylesheet Scan
  const rootCs = getComputedStyle(document.documentElement);
  const bodyCs = getComputedStyle(document.body);
  let hasWebkitScrollbar = false;
  let scrollbarWidthPx = null;
  let hasFirefoxThinGuard = false;
  let hasStandardScrollbarColor = Boolean(
    (rootCs.scrollbarColor && rootCs.scrollbarColor !== 'auto')
    || (bodyCs.scrollbarColor && bodyCs.scrollbarColor !== 'auto')
  );
  let hasForcedColorsFocusMedia = false;
  let hasFocusVisibleRealOutline = false;
  let hasFocusVisibleOutlineNone = false;
  let hasAnyFocusOutlineNone = false;

  const hasNonNoneOutlineDecl = (txt) => {
    for (const m of txt.matchAll(/\boutline\s*:\s*([^;}\n]+)/gi)) {
      const val = m[1].trim().replace(/\s*!important$/i, '').trim();
      if (val && !/^(?:none|0(?:px|rem|em)?)$/i.test(val)) return true;
    }
    let hasStyle = false;
    let hasZeroWidth = false;
    for (const m of txt.matchAll(/\boutline-style\s*:\s*([^;}\n]+)/gi)) {
      const val = m[1].trim().replace(/\s*!important$/i, '').trim();
      if (val && !/^(?:none|hidden)$/i.test(val)) hasStyle = true;
    }
    for (const m of txt.matchAll(/\boutline-width\s*:\s*([^;}\n]+)/gi)) {
      const val = m[1].trim().replace(/\s*!important$/i, '').trim();
      if (/^0(?:px|rem|em)?$/i.test(val)) hasZeroWidth = true;
    }
    return hasStyle && !hasZeroWidth;
  };
  const hasOutlineNoneDecl = (txt) => {
    for (const m of txt.matchAll(/\boutline\s*:\s*([^;}\n]+)/gi)) {
      const val = m[1].trim().replace(/\s*!important$/i, '').trim();
      if (/^(?:none|0(?:px|rem|em)?)$/i.test(val)) return true;
    }
    for (const m of txt.matchAll(/\boutline-style\s*:\s*([^;}\n]+)/gi)) {
      const val = m[1].trim().replace(/\s*!important$/i, '').trim();
      if (/^(?:none|hidden)$/i.test(val)) return true;
    }
    return false;
  };

  const scanRules = (ruleList, inForcedColors = false) => {
    for (const rule of ruleList || []) {
      const txt = rule.cssText || '';
      const mediaText = rule.conditionText || rule.media?.mediaText || '';
      const nextForcedColors = inForcedColors || /\bforced-colors\s*:\s*active\b/i.test(mediaText);

      if (/::-webkit-scrollbar(?:\s*\{|\s*,)/i.test(txt)) {
        hasWebkitScrollbar = true;
        const wm = txt.match(/\bwidth\s*:\s*(\d+(?:\.\d+)?)px/i);
        if (wm) scrollbarWidthPx = parseFloat(wm[1]);
      } else if (/::-webkit-scrollbar\b/i.test(txt)) {
        hasWebkitScrollbar = true;
      }
      if (/\bscrollbar-color\s*:/i.test(txt)) hasStandardScrollbarColor = true;
      if (/not\s+selector\s*\(\s*::-webkit-scrollbar\s*\)/i.test(txt) && /\bscrollbar-width\s*:\s*thin\b/i.test(txt)) {
        hasFirefoxThinGuard = true;
      }

      const sel = rule.selectorText || '';
      if (sel) {
        const bodyIdx = txt.indexOf('{');
        const decl = bodyIdx !== -1 ? txt.slice(bodyIdx) : txt;
        if (nextForcedColors && /:focus(?:-visible)?\b/i.test(sel) && (hasNonNoneOutlineDecl(decl) || /\bborder(?:-color)?\s*:/i.test(decl))) {
          hasForcedColorsFocusMedia = true;
        }
        if (/:focus-visible\b/i.test(sel)) {
          if (hasNonNoneOutlineDecl(decl)) hasFocusVisibleRealOutline = true;
          else if (hasOutlineNoneDecl(decl)) hasFocusVisibleOutlineNone = true;
        } else if (/:focus\b/i.test(sel)) {
          if (hasOutlineNoneDecl(decl) && !hasNonNoneOutlineDecl(decl)) hasAnyFocusOutlineNone = true;
        }
      }

      if (rule.cssRules) scanRules(rule.cssRules, nextForcedColors);
    }
  };
  for (const sheet of document.styleSheets) {
    try { scanRules(sheet.cssRules, false); } catch { /* cross-origin stylesheet */ }
  }
  const ergonomicWidthOk = scrollbarWidthPx === null || (scrollbarWidthPx >= 10 && scrollbarWidthPx <= 12);
  const customScrollbar = {
    webkit: hasWebkitScrollbar,
    standard: hasStandardScrollbarColor,
    firefoxThinGuarded: hasFirefoxThinGuard,
    widthPx: scrollbarWidthPx,
    ergonomicWidthOk,
    ok: hasWebkitScrollbar && hasStandardScrollbarColor && ergonomicWidthOk,
  };
  const customScrollbarDetected = customScrollbar.ok;

  // 6. Context-Aware AI Micro-Copy Filler & Visible Debug State-Switcher Detector
  const aiFillerCopyHits = [];
  const visibleDebugControls = [];
  const alwaysBanPatterns = [
    /\b(?:ID|REF|SYS|NODE|SEC|UNIT|MOD|PRJ|ARC|VER|BLD|SN|LDN|NYC|TYO|BER|PAR|MIL)-(?:0{2,5}|\d{2,5})\b/,
    /(?:^|\s)\/\/\s*[A-Za-z0-9À-ÿ]/,
    /\b(?:ANTEPRIMA\s+LIVE|LIVE\s+PREVIEW|DEMO\s+LIVE|PREVIEW\s+MODE)\b/i,
  ];
  const nonTelemetryBanPatterns = [
    /\d{1,3}\.\d{3,6}\s*°\s*[NS]\s*[,·/\s]+\s*\d{1,3}\.\d{3,6}\s*°\s*[EW]/,
    /\b(?:VISITORS|VISITE|UPTIME|LATENCY|LATENZA)\s*[:=]\s*\d[\d,.\s]*(?:%|ms)?\b/i,
  ];
  const middotChainRe = /[A-Za-zÀ-ÿ]{3,}\s*[·•]\s*[A-Za-zÀ-ÿ]{3,}\s*[·•]\s*[A-Za-zÀ-ÿ0-9.]{2,}/;
  const middotTelemetryWordRe = /\b(?:live|online|active|attivo|stato|status|ready|sync|sistema|accesso|system|v\d[\d.]*)\b/i;
  const debugPattern = /\b(?:debug\s+(?:state|panel|mode|controls|bar|toolbar)|(?:pannello|modalit[àa]|barra|controlli)\s+(?:di\s+)?debug|state\s+switcher|switch\s+state|selettore\s+(?:di\s+)?stat[oi]|cambia\s+stato|preview\s+state|demo\s+states?|(?:simulate|simula|force|forza|trigger|toggle|test)\s+(?:an?\s+)?(?:error|errore|loading|caricamento|empty|vuoto)(?:\s+state)?|(?:loading|caricamento)\s*[|/·]\s*(?:empty|vuoto)\s*[|/·]\s*(?:error|errore))\b/i;

  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,a,button,label,span,li,footer,aside,div')) {
    if (!visible(el)) continue;
    const cls = typeof el.className === 'string' ? el.className : '';
    if ((/\b(?:debug-panel|state-switcher|debug-toolbar)\b/i.test(cls) || el.hasAttribute('data-debug-panel') || el.hasAttribute('data-state-switcher')) && visibleDebugControls.length < 8) {
      visibleDebugControls.push({ tag: el.tagName, text: (el.innerText || cls).trim().slice(0, 50) });
    }
    const directText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!directText) continue;
    const hasHardFiller = alwaysBanPatterns.some((re) => re.test(directText));
    const hasTelemetrySlop = !allowTelemetryData && (
      nonTelemetryBanPatterns.some((re) => re.test(directText))
      || (middotChainRe.test(directText) && middotTelemetryWordRe.test(directText))
    );
    if ((hasHardFiller || hasTelemetrySlop) && aiFillerCopyHits.length < 10) {
      aiFillerCopyHits.push({ tag: el.tagName, text: directText.slice(0, 50) });
    }
    if (debugPattern.test(directText) && visibleDebugControls.length < 8) {
      visibleDebugControls.push({ tag: el.tagName, text: directText.slice(0, 50) });
    }
  }

  // 7. 3D Stage A11y, Real <spline-viewer> Shadow-DOM Render & Fake-3D Detector (R12)
  const stage3dNodes = [...document.querySelectorAll('spline-viewer, [data-3d-stage], iframe[data-3d-stage]')];
  const stage3dA11yIssues = [];
  for (const node of stage3dNodes) {
    const region = node.closest('[role="region"][aria-label]');
    if (!region) stage3dA11yIssues.push('3D stage missing enclosing role="region" + aria-label');
    const toggle = document.querySelector('[aria-expanded][data-3d-toggle], #toggle-3d[aria-expanded]');
    if (!toggle) stage3dA11yIssues.push('3D stage missing Inspect 3D button with aria-expanded');
    const live = document.querySelector('[aria-live="polite"]');
    if (!live) stage3dA11yIssues.push('3D stage missing aria-live="polite" status announcer');
  }

  const isHiddenInShadow = (el) => {
    let cur = el;
    let op = 1;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true' || cur.hasAttribute('inert')) return true;
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
      const curOp = parseFloat(cs.opacity || '1');
      op *= Number.isFinite(curOp) ? curOp : 1;
      cur = cur.parentElement;
    }
    return op <= 0.05;
  };

  const fake3dStageHits = [];
  const stageCandidates = [...document.querySelectorAll(
    '[data-3d-stage], [data-3d-scene], [class*="3d-stage"], [class*="stage-3d"], [class*="scene-3d"], [class*="hero-3d"], [class*="model-3d"], [class*="fake-3d"], [id*="3d-stage"], [id*="stage-3d"], [id*="scene-3d"], [id*="hero-3d"]'
  )];
  const topStages = stageCandidates.filter((el) => !stageCandidates.some((other) => other !== el && other.contains(el)));
  for (const stage of topStages) {
    if (!visible(stage)) continue;
    const hasVisibleChild3d = [...stage.querySelectorAll('spline-viewer, canvas, iframe')].some(visible);
    const hasVisibleShadowCanvas = Boolean(
      stage.shadowRoot && [...stage.shadowRoot.querySelectorAll('canvas')].some((c) => {
        const sr = c.getBoundingClientRect();
        return sr.width >= 10 && sr.height >= 10 && !isHiddenInShadow(c);
      })
    );
    const hasReal3dEl = (stage.matches('spline-viewer, canvas, iframe') && visible(stage))
      || hasVisibleChild3d
      || hasVisibleShadowCanvas;
    if (!hasReal3dEl && fake3dStageHits.length < 8) {
      const label = stage.id || (typeof stage.className === 'string' && stage.className.trim()) || '(3d-stage)';
      fake3dStageHits.push({
        id: label.slice(0, 48),
        reason: '3D stage contains no visible <spline-viewer>, <canvas>, or <iframe> (CSS/SVG fake-3D shortcut — R12 AUTO-VETO)',
      });
    }
  }
  const visible3dLabels = [...document.querySelectorAll('[data-3d-label], [data-3d-hotspot], [data-3d-badge]')].filter(visible);
  const anyReal3dVisible = [...document.querySelectorAll('spline-viewer, canvas, iframe')].some(visible);
  if (visible3dLabels.length > 0 && !anyReal3dVisible && fake3dStageHits.length === 0) {
    fake3dStageHits.push({
      id: '(orphan-3d-labels)',
      reason: '3D labels/hotspots rendered with zero visible <spline-viewer>, <canvas>, or <iframe> on page (R12 AUTO-VETO)',
    });
  }

  // 8. Stuck opacity:0, Real <spline-viewer> Shadow-DOM <canvas> & 2D-only Pixel Probe (HARD GATE 3 / R12)
  const stuckInvisible = [];
  for (const el of document.querySelectorAll('section, article, h1, h2, h3, p, figure, [data-reveal], .reveal')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const inView = r.top < vh * 0.82 && r.bottom > vh * 0.12;
    if (!inView) continue;
    const { hiddenByDom, effectiveOpacity } = inspectAncestors(el);
    if (!hiddenByDom && effectiveOpacity < 0.05 && stuckInvisible.length < 8) {
      stuckInvisible.push({ tag: el.tagName, text: (el.innerText || '').trim().slice(0, 35) });
    }
  }

  // Never call drawImage/getImageData on WebGL or <spline-viewer> Shadow-DOM canvases;
  // delegate their pixel proof exclusively to Playwright verifyReal3dRender().
  const probeCanvasPixels = (c, isSplineShadow = false) => {
    if (c.width === 0 || c.height === 0) {
      return { ok: false, status: 'zero-buffer', webglVerifyScreenshot: false };
    }
    const hostTag = c.getRootNode?.()?.host?.tagName?.toLowerCase?.() || '';
    const inSplineShadow = Boolean(isSplineShadow || hostTag === 'spline-viewer');

    if (inSplineShadow) {
      try {
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (gl?.isContextLost?.()) {
          return { ok: false, status: 'webgl-context-lost', webglVerifyScreenshot: false };
        }
      } catch {
        // OffscreenCanvas or restricted shadow context — verify via GPU compositor screenshot
      }
      return { ok: true, status: 'webgl-active-verify-via-screenshot', webglVerifyScreenshot: true };
    }

    let ctx2d = null;
    try {
      ctx2d = c.getContext('2d');
    } catch {
      // OffscreenCanvas transferred to a worker cannot be read synchronously via 2D drawImage
      return { ok: true, status: 'offscreen-verify-via-screenshot', webglVerifyScreenshot: true };
    }

    if (ctx2d === null) {
      // Non-2D context already bound (WebGL2 / WebGL / WebGPU): never probe via drawImage/getImageData
      try {
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (gl?.isContextLost?.()) {
          return { ok: false, status: 'webgl-context-lost', webglVerifyScreenshot: false };
        }
      } catch {
        // Fall through to GPU compositor screenshot verification
      }
      return { ok: true, status: 'webgl-active-verify-via-screenshot', webglVerifyScreenshot: true };
    }

    // 2D <canvas> only: sample 64x64 pixels for blank / solid-black / solid-white-flash defects
    let status = 'ok';
    try {
      const probeSize = 64;
      const totalPixels = probeSize * probeSize;
      const probe = document.createElement('canvas');
      probe.width = probeSize;
      probe.height = probeSize;
      const pctx = probe.getContext('2d');
      pctx.drawImage(c, 0, 0, probeSize, probeSize);
      const data = pctx.getImageData(0, 0, probeSize, probeSize).data;
      let maxAlpha = 0;
      let visiblePixels = 0;
      let opaquePixels = 0;
      let minLum = 255;
      let maxLum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a > maxAlpha) maxAlpha = a;
        if (a > 4) {
          visiblePixels += 1;
          if (a >= 240) opaquePixels += 1;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (lum < minLum) minLum = lum;
          if (lum > maxLum) maxLum = lum;
        }
      }
      if (maxAlpha === 0 || visiblePixels === 0) status = 'fully-transparent';
      else if (opaquePixels >= totalPixels * 0.9 && maxLum <= 4) status = 'solid-black';
      else if (opaquePixels >= totalPixels * 0.9 && maxLum - minLum < 2 && minLum >= 250) status = 'solid-white-flash';
    } catch {
      status = 'tainted';
    }
    return status === 'ok'
      ? { ok: true, status: 'rendered', webglVerifyScreenshot: false }
      : { ok: false, status, webglVerifyScreenshot: false };
  };

  const splineViewers = [...document.querySelectorAll('spline-viewer')];
  const splineViewerAudit = { count: splineViewers.length, viewers: [], issues: [] };
  const seenCanvases = new Set();
  const canvasEntries = [];
  const isValidSplineUrl = (raw) => {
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
  };
  const placeholderSplineRe = /(?:REPLACE_WITH|PLACEHOLDER|YOUR_SCENE|EXAMPLE_SCENE|XXXXX|\bTODO\b)|^#$/i;

  for (const v of splineViewers) {
    const id = v.id || 'spline-viewer';
    const url = (v.getAttribute('url') || '').trim();
    const { hiddenByDom } = inspectAncestors(v);
    const hasInvalidOrPlaceholderUrl = !url || placeholderSplineRe.test(url) || !isValidSplineUrl(url);
    const shadowCanvas = v.shadowRoot?.querySelector('canvas') || null;
    const logoPresent = Boolean(v.shadowRoot?.querySelector('#logo'));
    const entryIssues = [];
    const entry = {
      id,
      url: url || '(missing)',
      hasShadowRoot: Boolean(v.shadowRoot),
      canvasWidth: shadowCanvas?.width || 0,
      canvasHeight: shadowCanvas?.height || 0,
      logoStripped: !logoPresent,
      status: 'ok',
    };
    if (hasInvalidOrPlaceholderUrl) {
      entryIssues.push('placeholder-or-invalid-url');
      splineViewerAudit.issues.push(`${id}: missing, placeholder, or non-.splinecode url ("${url}")`);
    }
    if (!hiddenByDom) {
      if (!v.shadowRoot) {
        entryIssues.push('missing-shadow-root');
        splineViewerAudit.issues.push(`${id}: shadowRoot missing (@splinetool/viewer not loaded/upgraded)`);
      } else if (!shadowCanvas) {
        entryIssues.push('missing-shadow-canvas');
        splineViewerAudit.issues.push(`${id}: Shadow DOM has no <canvas>`);
      } else {
        seenCanvases.add(shadowCanvas);
        const shadowHidden = isHiddenInShadow(shadowCanvas);
        canvasEntries.push({ canvas: shadowCanvas, id: `${id}::shadow-canvas`, isSplineShadow: true, shadowHidden });
        const sr = shadowCanvas.getBoundingClientRect();
        if (shadowHidden) {
          entryIssues.push('hidden-shadow-canvas');
          splineViewerAudit.issues.push(`${id}: Shadow <canvas> is hidden (display:none, visibility:hidden, or opacity:0)`);
        } else if (shadowCanvas.width === 0 || shadowCanvas.height === 0) {
          entryIssues.push('zero-buffer-canvas');
          splineViewerAudit.issues.push(`${id}: Shadow <canvas> has zero buffer (${shadowCanvas.width}x${shadowCanvas.height})`);
        } else if (sr.width < 10 || sr.height < 10) {
          entryIssues.push('collapsed-canvas-box');
          splineViewerAudit.issues.push(`${id}: Shadow <canvas> bounding box collapsed (${Math.round(sr.width)}x${Math.round(sr.height)})`);
        }
      }
    }
    if (entryIssues.length) entry.status = entryIssues.join('+');
    splineViewerAudit.viewers.push(entry);
  }

  for (const c of document.querySelectorAll('canvas')) {
    if (!seenCanvases.has(c)) {
      seenCanvases.add(c);
      canvasEntries.push({ canvas: c, id: c.id || '(canvas)', isSplineShadow: false, shadowHidden: false });
    }
  }
  for (const stage of document.querySelectorAll('[data-3d-stage]')) {
    if (stage.shadowRoot) {
      for (const c of stage.shadowRoot.querySelectorAll('canvas')) {
        if (!seenCanvases.has(c)) {
          seenCanvases.add(c);
          canvasEntries.push({
            canvas: c,
            id: `${stage.id || 'stage-3d'}::shadow-canvas`,
            isSplineShadow: stage.tagName.toLowerCase() === 'spline-viewer',
            shadowHidden: isHiddenInShadow(c),
          });
        }
      }
    }
  }

  const blankCanvases = [];
  const webglCanvasesNotice = [];
  for (const { canvas: c, id, isSplineShadow, shadowHidden } of canvasEntries) {
    if (shadowHidden) continue;
    const { hiddenByDom } = isSplineShadow ? { hiddenByDom: false } : inspectAncestors(c);
    if (hiddenByDom) continue;
    const r = c.getBoundingClientRect();
    if (!isSplineShadow && (c.width === 0 || c.height === 0)) {
      blankCanvases.push({ id, status: 'zero-buffer', buffer: `${c.width}x${c.height}` });
      continue;
    }
    if (r.width < 10 || r.height < 10) {
      if (!isSplineShadow && r.bottom >= 0 && r.top <= vh) {
        blankCanvases.push({ id, status: 'collapsed-box', buffer: `${c.width}x${c.height}` });
      }
      continue;
    }
    if (r.bottom < 0 || r.top > vh) continue;
    const res = probeCanvasPixels(c, isSplineShadow);
    if (!res.ok) {
      blankCanvases.push({ id, status: res.status, buffer: `${c.width}x${c.height}` });
      if (isSplineShadow) {
        splineViewerAudit.issues.push(`${id}: failed non-empty render check (${res.status}, ${c.width}x${c.height})`);
      }
    } else if (res.webglVerifyScreenshot) {
      webglCanvasesNotice.push({ id, status: res.status, buffer: `${c.width}x${c.height}` });
    }
  }

  // 8B. HARD GATE 3 — Zero Text-Over-Text & 3D HUD/Label Overlap Check (R13 Smart Anti-False-Positive Filter)
  // Exclusions: (1) inactive GSAP/scroll chapters (opacity < 0.08 or visibility: hidden on self/ancestors);
  // (2) header, nav, [data-sticky-chrome] pairs in textOverText while window.scrollY > 0;
  // (3) sub-pixel tolerance: flag ONLY when intersection exceeds > 2px in BOTH width and height.
  const isInactiveChapterOrHidden = (el) => {
    let cur = el;
    let effectiveOpacity = 1;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true' || cur.hasAttribute('inert')) return true;
      const cs = getComputedStyle(cur);
      const op = parseFloat(cs.opacity || '1');
      effectiveOpacity *= Number.isFinite(op) ? op : 1;
      if (cs.display === 'none' || cs.visibility === 'hidden' || op < 0.08 || effectiveOpacity < 0.08) return true;
      cur = cur.parentElement;
    }
    return false;
  };
  const isInStickyChrome = (el) => Boolean(el.closest('header, nav, [data-sticky-chrome]'));
  const rectsOverlap = (a, b, minExclusivePx = 2) => {
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return ox > minExclusivePx && oy > minExclusivePx ? { ox: Math.round(ox), oy: Math.round(oy) } : null;
  };
  const clipRectToBox = (r, clip) => {
    const left = Math.max(r.left, clip.left);
    const right = Math.min(r.right, clip.right);
    const top = Math.max(r.top, clip.top);
    const bottom = Math.min(r.bottom, clip.bottom);
    return { left, right, top, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  };
  const getTextGlyphRects = (el, elBox) => {
    const rects = [];
    if (typeof document.createTreeWalker === 'function') {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.textContent || !node.textContent.trim()) continue;
        if (node.parentElement && node.parentElement !== el && isInactiveChapterOrHidden(node.parentElement)) continue;
        try {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const cr of range.getClientRects()) {
            const clipped = clipRectToBox(cr, elBox);
            if (clipped.width > 2 && clipped.height > 2) rects.push(clipped);
          }
        } catch { /* fallback below */ }
      }
    }
    return rects.length ? rects : [elBox];
  };
  const isFixedOrSticky = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const pos = getComputedStyle(cur).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
      cur = cur.parentElement;
    }
    return false;
  };

  const hudLabelNodes = [...document.querySelectorAll(
    '[data-3d-label], [data-3d-badge], [data-3d-hotspot], [data-hotspot], [role="tooltip"], .tooltip, .hotspot, .label-3d, .badge-3d, .hud-label'
  )].filter((el) => visible(el) && !isInactiveChapterOrHidden(el));
  const copyTextNodes = [...document.querySelectorAll(
    'h1, h2, h3, h4, p, [data-subtitle], .subtitle, .hero-subtitle, .lead, [class*="subtitle" i], [class*="subhead" i]'
  )].filter((el) => visible(el) && !isInactiveChapterOrHidden(el) && (el.innerText || '').trim().length > 0);

  const copyWithRects = copyTextNodes.map((el) => {
    const box = getClippedRect(el);
    return {
      el,
      box,
      glyphRects: getTextGlyphRects(el, box),
      pinned: isFixedOrSticky(el),
      inStickyChrome: isInStickyChrome(el),
      label: `${el.tagName}("${(el.innerText || '').trim().slice(0, 32)}")`,
    };
  });

  const hudTextOverlaps = [];
  for (const badge of hudLabelNodes) {
    const br = getClippedRect(badge);
    const badgeLabel = `${badge.tagName}("${(badge.innerText || badge.getAttribute('aria-label') || badge.className || '').toString().trim().slice(0, 32)}")`;
    for (const copy of copyWithRects) {
      if (badge === copy.el || badge.contains(copy.el) || copy.el.contains(badge)) continue;
      if (!rectsOverlap(br, copy.box, 2)) continue;
      const hit = copy.glyphRects.map((gr) => rectsOverlap(br, gr, 2)).find(Boolean);
      if (hit && hudTextOverlaps.length < 12) {
        hudTextOverlaps.push({ badge: badgeLabel, text: copy.label, overlapPx: `${hit.ox}x${hit.oy}` });
      }
    }
  }

  const textOverTextOverlaps = [];
  for (let i = 0; i < copyWithRects.length && textOverTextOverlaps.length < 12; i += 1) {
    const a = copyWithRects[i];
    for (let j = i + 1; j < copyWithRects.length && textOverTextOverlaps.length < 12; j += 1) {
      const b = copyWithRects[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (window.scrollY > 0 && (a.inStickyChrome || b.inStickyChrome)) continue;
      if (window.scrollY > 24 && a.pinned !== b.pinned) continue;
      if (!rectsOverlap(a.box, b.box, 2)) continue;
      let hit = null;
      for (const ar of a.glyphRects) {
        for (const br of b.glyphRects) {
          hit = rectsOverlap(ar, br, 2);
          if (hit) break;
        }
        if (hit) break;
      }
      if (hit) {
        textOverTextOverlaps.push({ first: a.label, second: b.label, overlapPx: `${hit.ox}x${hit.oy}` });
      }
    }
  }

  // 9. WCAG AA text contrast spot-check & clipped text
  const parseRgb = (s) => {
    const m = s && s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
  };
  const lum = ([r, g, b]) => {
    const c = [r, g, b].map((v) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const effectiveBg = (el) => {
    let cur = el;
    while (cur && cur !== document.documentElement) {
      const c = parseRgb(getComputedStyle(cur).backgroundColor);
      if (c && c[3] >= 0.85) return c;
      cur = cur.parentElement;
    }
    return parseRgb(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1];
  };

  const lowContrastSamples = [];
  const clippedElements = [];
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,a,button,label,span,td,th,li')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    const fg = parseRgb(cs.color);
    const bg = effectiveBg(el);
    if (fg && bg && el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const l1 = lum(fg);
      const l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize);
      const isLarge = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
      const minRatio = isLarge ? 3.0 : 4.5;
      if (ratio < minRatio && lowContrastSamples.length < 10) {
        lowContrastSamples.push({ text: el.innerText.trim().slice(0, 35), ratio: +ratio.toFixed(2), required: minRatio });
      }
    }
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX === 'hidden' && cs.textOverflow !== 'ellipsis' && clippedElements.length < 8) {
      clippedElements.push({ tag: el.tagName, text: el.innerText.trim().slice(0, 35) });
    }
  }

  // 10. Font loading & Focus ring probe
  const fontsFailed = [...(document.fonts || [])].filter((f) => f.status === 'error').map((f) => f.family);
  const firstInteractive = [...document.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])')].find(visible);
  let focusProbe = 'none';
  let liveOutlineVisible = false;
  if (firstInteractive) {
    const before = `${getComputedStyle(firstInteractive).outline}|${getComputedStyle(firstInteractive).boxShadow}`;
    firstInteractive.focus();
    const focusedCs = getComputedStyle(firstInteractive);
    const after = `${focusedCs.outline}|${focusedCs.boxShadow}`;
    const fv = firstInteractive.matches(':focus-visible');
    liveOutlineVisible = focusedCs.outlineStyle !== 'none' && parseFloat(focusedCs.outlineWidth || '0') > 0;
    focusProbe = before !== after ? 'visible-change' : (fv ? 'no-outline-or-shadow-delta' : 'needs-keyboard-tab-check');
    firstInteractive.blur();
  }

  // 11. Accessibility Tree Summary (v6.2.0)
  const hasAccessibleName = (el) => {
    if ((el.innerText || '').trim().length > 0) return true;
    if ((el.getAttribute('aria-label') || '').trim().length > 0) return true;
    if ((el.getAttribute('title') || '').trim().length > 0) return true;
    const labelledBy = (el.getAttribute('aria-labelledby') || '').trim();
    if (labelledBy) {
      const resolved = labelledBy.split(/\s+/).some((id) => {
        const ref = document.getElementById(id);
        return Boolean(ref && (ref.textContent || '').trim().length > 0);
      });
      if (resolved) return true;
    }
    for (const img of el.querySelectorAll('img[alt]')) {
      if ((img.getAttribute('alt') || '').trim().length > 0) return true;
    }
    for (const svg of el.querySelectorAll('svg')) {
      if (svg.getAttribute('aria-hidden') === 'true') continue;
      if ((svg.getAttribute('aria-label') || '').trim().length > 0) return true;
      const svgTitle = svg.querySelector('title');
      if (svgTitle && (svgTitle.textContent || '').trim().length > 0) return true;
    }
    return false;
  };

  const unlabeledIconButtons = [];
  for (const el of document.querySelectorAll('button, a[href], [role="button"]')) {
    if (!visible(el)) continue;
    if (!hasAccessibleName(el) && unlabeledIconButtons.length < 15) {
      const r = el.getBoundingClientRect();
      unlabeledIconButtons.push({
        tag: el.tagName,
        id: el.id || null,
        cls: (typeof el.className === 'string' ? el.className.trim().slice(0, 40) : '') || null,
        size: `${Math.round(r.width)}x${Math.round(r.height)}`,
      });
    }
  }

  const headingSkips = [];
  let prevHeadingLevel = null;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"][aria-level]')) {
    if (!visible(h)) continue;
    const tagMatch = h.tagName.match(/^H([1-6])$/i);
    const level = tagMatch ? Number(tagMatch[1]) : Number.parseInt(h.getAttribute('aria-level') || '', 10);
    if (!Number.isInteger(level) || level < 1 || level > 6) continue;
    if (prevHeadingLevel !== null && level > prevHeadingLevel + 1 && headingSkips.length < 15) {
      headingSkips.push({
        from: `H${prevHeadingLevel}`,
        to: `H${level}`,
        text: (h.innerText || h.getAttribute('aria-label') || '').trim().slice(0, 40),
      });
    }
    prevHeadingLevel = level;
  }

  const topLayerSet = new Set();
  for (const d of document.querySelectorAll('dialog[open]')) topLayerSet.add(d);
  try {
    for (const p of document.querySelectorAll('[popover]:popover-open')) topLayerSet.add(p);
  } catch { /* :popover-open unsupported in older engine */ }
  const activeTopLayerCount = topLayerSet.size;

  const hasForcedColorsSafeFocus = Boolean(
    hasForcedColorsFocusMedia
    || (!hasFocusVisibleOutlineNone && (hasFocusVisibleRealOutline || liveOutlineVisible || !hasAnyFocusOutlineNone))
  );

  const a11yTreeSummary = {
    unlabeledIconButtons,
    headingSkips,
    activeTopLayerCount,
    hasForcedColorsSafeFocus,
  };

  return {
    viewport: `${vw}x${vh}`,
    scrollY: Math.round(window.scrollY),
    scrollPct,
    horizontalOverflowPx,
    brokenImages,
    inertControls,
    smallTouchTargets: smallTargets,
    pillControls,
    customScrollbar,
    customScrollbarDetected,
    aiFillerCopyHits,
    visibleDebugControls,
    stage3dA11yIssues,
    fake3dStageHits,
    splineViewerAudit,
    hudTextOverlaps,
    textOverTextOverlaps,
    stuckInvisible,
    blankCanvases,
    webglCanvasesNotice,
    paintedRadiiPx: [...radii].sort((a, b) => a - b),
    lowContrastSamples,
    clippedElements,
    fontsFailed,
    focusProbe,
    a11yTreeSummary,
  };
};

/**
 * Returns the pure self-contained JS arrow function source (without any `export` keyword)
 * ready to be pasted or passed directly to Playwright MCP `browser_evaluate`.
 */
export function getComputedDomAuditSource() {
  return runComputedDomAudit.toString();
}

/**
 * Playwright-side R12 Real 3D Render Proof (zero canvas.toDataURL / gl.readPixels):
 *   1) Network Asset Gate: intercepts .splinecode / .glb / .gltf / .hdr responses, awaits
 *      all pending response.body() promises via Promise.allSettled(pending) BEFORE detaching
 *      the listener, and asserts status === 200 && byteLength > 1024.
 *   2) GPU Compositor Node Screenshot: waits for `load` + visible 3D stage + settled 3D responses,
 *      captures a PNG screenshot of `spline-viewer, canvas[data-3d-stage]`, and verifies real
 *      color/alpha pixel variance > 0.
 */
export async function verifyReal3dRender(page, opts = {}) {
  const {
    targetUrl = null,
    selector = 'spline-viewer, canvas[data-3d-stage]',
    timeoutMs = 15000,
    settleMs = 800,
    minBytes = 1024,
  } = opts || {};

  const assetRe = /\.(?:splinecode|glb|gltf|hdr)(?:[?#]|$)/i;
  const loaded3dAssets = [];
  const assetErrors = [];
  const pending = [];
  const startedAt = Date.now();
  const remainingMs = () => Math.max(0, timeoutMs - (Date.now() - startedAt));

  let resolveFirst3d;
  const first3dSettled = new Promise((res) => { resolveFirst3d = res; });

  const sleepBounded = (ms) => {
    const dur = Math.max(0, ms);
    if (dur === 0) return Promise.resolve();
    return new Promise((res) => { setTimeout(res, dur); });
  };

  const raceTimeout = async (promise, ms) => {
    if (ms <= 0) return;
    let timer;
    try {
      await Promise.race([
        promise,
        new Promise((res) => { timer = setTimeout(res, ms); }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  };

  const onResponse = (response) => {
    const url = response.url();
    if (!assetRe.test(url)) return;
    const task = (async () => {
      const status = response.status();
      let byteLength = 0;
      try {
        const body = await response.body();
        byteLength = body ? body.byteLength : 0;
      } catch {
        byteLength = 0;
      }
      if (status === 200 && byteLength > minBytes) {
        loaded3dAssets.push({ url, status, byteLength });
      } else {
        assetErrors.push({ url, status, byteLength });
      }
    })();
    pending.push(task);
    task.finally(() => resolveFirst3d());
  };

  const drainPending = async () => {
    let settledCount = 0;
    while (settledCount < pending.length) {
      const batch = pending.slice(settledCount);
      settledCount = pending.length;
      const remain = Math.max(1000, remainingMs());
      await raceTimeout(Promise.allSettled(batch), remain);
      if (remainingMs() <= 0) break;
    }
  };

  const stageLocator = page.locator(selector).first();
  let stageError = null;
  let pngBuffer = Buffer.alloc(0);
  let variance = { width: 0, height: 0, channelSpread: 0, hasVariance: false };

  page.on('response', onResponse);
  try {
    if (targetUrl) {
      await page.goto(targetUrl, { waitUntil: 'load', timeout: timeoutMs });
    }
    try {
      await stageLocator.waitFor({ state: 'visible', timeout: Math.max(1000, remainingMs()) });
    } catch (err) {
      stageError = err?.message || '3D stage did not become visible before timeout';
    }

    if (!stageError) {
      if (pending.length === 0) {
        await raceTimeout(first3dSettled, Math.min(Math.max(1000, remainingMs()), 6000));
      }
      await drainPending();
      await sleepBounded(Math.min(settleMs, Math.max(0, remainingMs())));
      await drainPending();
    } else {
      await drainPending();
    }
  } finally {
    await raceTimeout(Promise.allSettled(pending), Math.max(1000, remainingMs()));
    page.off('response', onResponse);
  }

  if (!stageError) {
    try {
      pngBuffer = await stageLocator.screenshot({ type: 'png', timeout: Math.max(2000, remainingMs() || 5000) });
      const dataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;

      // Decode GPU-composited PNG on a clean 2D scratch canvas to measure real color/alpha variance
      variance = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const w = Math.min(128, Math.max(1, img.naturalWidth));
        const h = Math.min(128, Math.max(1, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let rMin = 255;
        let rMax = 0;
        let gMin = 255;
        let gMax = 0;
        let bMin = 255;
        let bMax = 0;
        let aMin = 255;
        let aMax = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (r < rMin) rMin = r;
          if (r > rMax) rMax = r;
          if (g < gMin) gMin = g;
          if (g > gMax) gMax = g;
          if (b < bMin) bMin = b;
          if (b > bMax) bMax = b;
          if (a < aMin) aMin = a;
          if (a > aMax) aMax = a;
        }
        const channelSpread = (rMax - rMin) + (gMax - gMin) + (bMax - bMin) + (aMax - aMin);
        return {
          width: img.naturalWidth,
          height: img.naturalHeight,
          channelSpread,
          hasVariance: channelSpread > 0,
        };
      }, dataUrl);
    } catch (err) {
      stageError = err?.message || 'Failed to capture or decode 3D stage screenshot';
    }
  }

  return {
    loaded3dAssets,
    assetErrors,
    pngBytes: pngBuffer.byteLength,
    variance,
    ...(stageError ? { stageError } : {}),
    pass: !stageError
      && loaded3dAssets.length > 0
      && assetErrors.length === 0
      && pngBuffer.byteLength > 0
      && variance.hasVariance,
  };
}

function printHelp() {
  process.stdout.write(`Anti UI Slop v8.0.0-open-source — Computed-DOM Audit & R12 3D Render Probe
Single Source of Truth for Node ESM & Playwright MCP (zero dependencies).

Usage:
  node dom-audit-probe.mjs --print-dom-probe   Print pure self-contained JS arrow fn
                                               (async (opts = {}) => { ... }) for
                                               Playwright MCP browser_evaluate
  node dom-audit-probe.mjs --print-r12-probe   Print verifyReal3dRender(page, opts)
                                               function for Playwright R12 3D proof
  node dom-audit-probe.mjs --help | -h         Show this help

ESM Imports:
  import {
    runComputedDomAudit,
    getComputedDomAuditSource,
    verifyReal3dRender,
  } from './scripts/dom-audit-probe.mjs';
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
  } else if (args.includes('--print-dom-probe')) {
    process.stdout.write(`${getComputedDomAuditSource()}\n`);
    process.exitCode = 0;
  } else if (args.includes('--print-r12-probe')) {
    process.stdout.write(`${verifyReal3dRender.toString()}\n`);
    process.exitCode = 0;
  } else {
    printHelp();
    process.exitCode = 1;
  }
}
