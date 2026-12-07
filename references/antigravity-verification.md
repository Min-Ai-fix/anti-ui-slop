# Live Browser, Smart Vision Budget & Forensic Verification (Playwright MCP — v6.2.0)

> **Phase-Scoped Verification Isolation:** In **PLAN 3**, do **NOT** stack this file and `references/uizze-critique.md` on top of PLAN 1–2 authoring playbooks in the main context. Delegate both directly to a clean-context Verification/Critique Subagent (`invoke_subagent`), or read only the essential checklist here after code authoring finishes.

Static source checks (`scripts/count-finish.mjs`) catch code-level issues fast, while **live Playwright MCP rendering, reversible multi-phone DOM probes, HARD GATE 3 bounding-box overlap & real-3D render checks (`R12`/`R13`), and targeted Smart-Vision captures are mandatory** in **PLAN 3** before presenting any web UI in **PLAN 4**.

---

## Path A — Playwright MCP Smart-Vision & Reversible Multi-Phone Audit

### 1. Smart Vision Budget (Max 6–8 Screenshots per Critique Round — Zero Context Overflow)
Verify the entire **Reversible Multi-Phone Matrix** programmatically (`1440×900` → `440×956` → `390×844` → `360×800` → `844×390` → `1440×900` return) using fast zero-token `browser_evaluate` probes, while keeping visual screenshot captures focused and lean (**at most 6–8 PNGs per critique round**):

1. `browser_navigate` to the local dev server or preview URL; wait for `document.fonts.ready` and media/canvas settling.
2. Assert `browser_console_messages` and `browser_network_requests`: **0** `console.error`, **0** `pageerror`, **0** HTTP `>= 400`.
3. **Targeted Visual Captures (`0%`, `50%`, `100%` — Max 6–8 Images Total):**
   - **Desktop (`1440×900`):** Capture **`0%` (Hero/Viewport 1)**, **`50%` (Mid-page / Core Flow)**, and **`100%` (Footer / Closing CTA)** = **3 captures**; run DOM Audit at each stop.
   - **Mobile Flagship 6.9" (`440×956` — Pro Max / S-Ultra):** Capture **`0%`**, **`50%`**, and **`100%`** (or `0%` + `50%`) verifying lower-42% thumb arc CTAs and balanced `@container` density = **2–3 captures**; run DOM Audit.
   - **Mobile Compact 5.4" (`360×800`):** Capture **`0%`** (plus `50%` if dense grid/form) verifying `0px` overflow, clean multilingual display wrapping, and `>= 44×44px` touch targets = **1–2 captures**; run DOM Audit.
4. **Zero-Screenshot Programmatic Reversible-Resize Sweep:**
   - Resize smoothly through **`390×844` (6.1" Standard)** → **`844×390` (Landscape)** → **back to `1440×900` (Reversible Return)** in the same continuous session, running the Computed-DOM Audit Script at each resize to confirm `0px` overflow, zero broken `<canvas>`, zero stuck `opacity: 0`, zero HUD/text overlaps, and intact `ScrollTrigger` pinning without wasting screenshot tokens.
5. **HARD GATE 3 — R12 Real 3D Render Proof (Network + GPU Compositor Screenshot) & R13 Smart Overlap Verification:**
   - **R12 2-Step Real 3D Render Proof *(Never rely on `canvas.toDataURL()` or `gl.readPixels()` on WebGL — drawing buffers clear after compositing without `preserveDrawingBuffer: true`)*:**
     1. **Network Asset Gate (`page.on('response')`):** Intercept all `.splinecode`, `.glb`, `.gltf`, and `.hdr` responses and assert `response.status() === 200` and `(await response.body()).byteLength > 1024`.
     2. **GPU Compositor Node Screenshot:** Capture `await page.locator('spline-viewer, canvas[data-3d-stage]').first().screenshot()` directly from Playwright (reading the real GPU-composited frame) and assert the PNG buffer has real color/alpha pixel variance `> 0` (not uniform/blank).
   - **R13 Smart Anti-False-Positive Overlap Gate (`getBoundingClientRect()`):** Run the audit script below across Desktop and Mobile viewports asserting **`hudTextOverlaps.length === 0`** and **`textOverTextOverlaps.length === 0`**, applying the 3 exclusion rules: (1) ignore inactive GSAP/scroll chapters (`opacity < 0.08` or `visibility === 'hidden'` on self/ancestors); (2) exclude `header`, `nav`, `[data-sticky-chrome]` pairs from `textOverText` while `window.scrollY > 0`; (3) sub-pixel tolerance requiring intersection **`> 2px` in both width and height**.
   - **3D Scroll Immunity & ARIA Focus Trap *(when PLAN C is active)*:** Assert `splineViewerAudit.issues.length === 0` and `fake3dStageHits.length === 0`; dispatch `mouse.wheel(0, 600)` over the centered 3D stage asserting `window.scrollY > 0`; click `"Inspect 3D"`, verify `aria-expanded="true"`, keyboard `Tab` focus trap, `aria-live="polite"`, and instant `Escape` exit.

#### R12 Playwright 2-Step Real 3D Render Proof (`scripts/dom-audit-probe.mjs`)

Do **not** hand-paste or duplicate the R12 probe inline. Load the single-source-of-truth verifier from `scripts/dom-audit-probe.mjs` (awaits all pending `response.body()` promises via `Promise.allSettled(pending)` before listener cleanup, uses `waitUntil: 'load'` + visible `spline-viewer, canvas[data-3d-stage]` readiness instead of `networkidle`, asserts `.splinecode`/`.glb`/`.gltf`/`.hdr` `status === 200 && byteLength > 1024`, and verifies GPU compositor node screenshot pixel variance `> 0`):

```js
// In Playwright Node scripts (ESM):
import { verifyReal3dRender } from '<SKILL_DIR>/scripts/dom-audit-probe.mjs';

const r12 = await verifyReal3dRender(page, { targetUrl: 'http://localhost:3000' });
// Blocking gate: r12.pass === true (loaded3dAssets.length > 0 && assetErrors.length === 0 && variance.hasVariance)
```

```sh
# Or print the standalone Playwright function source for copy/paste or runner injection:
node "<SKILL_DIR>/scripts/dom-audit-probe.mjs" --print-r12-probe
```
6. **Interactive & Behind-the-Scenes States:** Exercise primary flows, keyboard `Tab` focus progression (`browser_press_key` `"Tab"`), and real `loading`/`empty`/`error`/`success` states without visible debug state-switcher toolbars.

---

### 2. Studio-Grade Computed-DOM Finish Audit Script (`scripts/dom-audit-probe.mjs`)

Run the single-source-of-truth read-only probe across viewports — never duplicate the probe inline. Pass `{ allowPills: true }` for Native/Playful/opt-in projects and `{ allowTelemetryData: true }` for Aviation/Maritime/Logistics/Medical/Robotics/Live-Sports/DevOps telemetry dashboards:

```sh
# Print a pure self-contained JS arrow function (async (opts = {}) => { ... }, no `export`)
# ready to pass directly into Playwright MCP `browser_evaluate`:
node "<SKILL_DIR>/scripts/dom-audit-probe.mjs" --print-dom-probe
```

```js
// Or import directly inside Playwright Node test runners (zero top-level DOM access):
import { runComputedDomAudit } from '<SKILL_DIR>/scripts/dom-audit-probe.mjs';

const audit = await page.evaluate(runComputedDomAudit, {
  allowPills: false,
  allowTelemetryData: false,
});
```

**What `scripts/dom-audit-probe.mjs` audits automatically in one zero-token pass:**
- Viewport metrics (`viewport`, `scrollY`, `scrollPct`, `horizontalOverflowPx`), `brokenImages`, `inertControls`, `smallTouchTargets` (`< 44×44px` on `vw <= 480`), `pillControls` (honoring `allowPills`), `customScrollbar` (`10px–12px` WebKit + Firefox `scrollbar-width: thin` inside `@supports not selector(::-webkit-scrollbar)`), `aiFillerCopyHits` (honoring `allowTelemetryData`), `visibleDebugControls`, `stage3dA11yIssues`, `fake3dStageHits`, `splineViewerAudit`, `stuckInvisible`, `lowContrastSamples`, `clippedElements`, `fontsFailed`, and `focusProbe`.
- **2D-Only Canvas Pixel Probe (`probeCanvasPixels`):** Inspects pixels via `drawImage`/`getImageData` **only** on 2D `<canvas>` elements; immediately detects WebGL canvases and `<spline-viewer>` Shadow-DOM canvases, verifies `!gl.isContextLost()`, and delegates pixel variance proof exclusively to `verifyReal3dRender()` (zero WebGL `preserveDrawingBuffer` false negatives).
- **R13 Smart Anti-False-Positive Overlap Filter:** Computes `hudTextOverlaps` and `textOverTextOverlaps` via `Range.getClientRects()`, excluding inactive GSAP/scroll chapters (`opacity < 0.08` or `visibility: hidden` on self/ancestors), excluding `header`/`nav`/`[data-sticky-chrome]` pairs while `window.scrollY > 0`, and requiring `> 2px` intersection in **both** width and height.
- **Accessibility Tree Summary (`a11yTreeSummary`):** Returns `unlabeledIconButtons`, `headingSkips` (e.g., `H1 -> H3`), `activeTopLayerCount` (`dialog[open], [popover]:popover-open`), and `hasForcedColorsSafeFocus`.

---

### 3. Interpret the Computed-DOM Audit (Blocking Defects)
Fix and re-verify ANY of these before entering the Critique Round or **PLAN 4**:
- `horizontalOverflowPx > 0` at `1440×900`, `440×956` (6.9"), `390×844`, `360×800`, or `844×390` (Landscape), or broken reversible return to `1440×900`.
- **`fake3dStageHits.length > 0` or `splineViewerAudit.issues.length > 0` or `blankCanvases.length > 0` or `verifyReal3dRender(...).pass === false` (`R12` AUTO-VETO):** Never trust `canvas.toDataURL()` or `gl.readPixels()` on WebGL (`preserveDrawingBuffer: false`). Always prove real 3D rendering via `verifyReal3dRender()` in `scripts/dom-audit-probe.mjs` — **Network Asset Gate** (`.splinecode`/`.glb`/`.gltf`/`.hdr` `status === 200 && byteLength > 1024`, awaiting `Promise.allSettled(pending)`) + **Playwright GPU Compositor Node Screenshot** (`page.locator('spline-viewer, canvas[data-3d-stage]').first().screenshot()` with real color/alpha pixel variance `> 0`), plus `canvas.width > 0 && canvas.height > 0` and zero CSS/SVG/primitive fake 3D.
- **`hudTextOverlaps.length > 0` or `textOverTextOverlaps.length > 0` (`R13` AUTO-VETO):** Zero `[data-3d-label]`, tooltip, or hotspot bounding-box intersections (`> 2px` in width AND height) over `<h1>`–`<h4>`, `<p>`, or subtitles, and zero real text-over-text collisions (automatically excluding inactive GSAP chapters `opacity < 0.08`/`visibility: hidden` and `header`/`nav`/`[data-sticky-chrome]` pairs during `window.scrollY > 0`).
- `pillControls.length > 0` *(when `--allow-pills` is NOT contracted)*.
- `customScrollbarDetected === false` (requires `webkit` at `10px–12px` [target `11px`], `standard` `scrollbar-color` + `scrollbar-width: thin` inside `@supports not selector(::-webkit-scrollbar)`, and `>= 3:1` thumb contrast).
- `aiFillerCopyHits.length > 0` (hard fake IDs, `//`, `LIVE PREVIEW`, or decorative telemetry outside `--allow-telemetry-data` domains).
- `visibleDebugControls.length > 0` (visible debug state-switcher toolbars).
- `stage3dA11yIssues.length > 0` (missing `role="region"`, `aria-label`, `aria-expanded`, or `aria-live="polite"` on PLAN C 3D stages).
- `a11yTreeSummary.unlabeledIconButtons.length > 0`, `a11yTreeSummary.headingSkips.length > 0`, or `a11yTreeSummary.hasForcedColorsSafeFocus === false`.
- `stuckInvisible.length > 0`, `brokenImages.length > 0`, `inertControls.length > 0`, `lowContrastSamples.length > 0`, `fontsFailed.length > 0`, or `smallTouchTargets.length > 0`.

---

## Path B — Cryptographic Visual Evidence Receipt (`uizze.visual-evidence.v1`)

After final captures pass the Independent Creative Director Critique (`invoke_subagent`), generate and verify `visual-evidence.json` using portable `<SKILL_DIR>` paths:

```sh
node "<SKILL_DIR>/scripts/build-visual-evidence.mjs" \
  --out ./artifacts/visual-evidence.json \
  --scope "Landing + interactive scroll desktop and reversible multi-phone states" \
  --platform web \
  --comparison existing-system \
  --source src/app/page.tsx \
  --check "desktop-hero|visual|1440x900|Chromium|0% populated editorial view|0 overflow, ergonomic 11px scrollbar active, contrast verified|./artifacts/desktop-0.png" \
  --check "mobile-flagship|visual|440x956|Chromium|6.9-inch flagship thumb-arc & scroll view|0 overflow, >=44px targets, clean multilingual display wrap|./artifacts/mobile-440-0.png" \
  --check "mobile-compact-error|interaction|360x800|Chromium|Invalid submit + recovery|Inline error wraps cleanly, retry succeeds|./artifacts/mobile-360-error.png|Submit invalid form;Verify inline error;Correct field and resubmit"

node "<SKILL_DIR>/scripts/verify-visual-evidence.mjs" ./artifacts/visual-evidence.json
```
