# Cinematic Motion Engine (Modular Plug-In for Awwwards & 3D Scroll Storytelling — v8.0.0)

Load this module **on demand** from `SKILL.md` whenever the project calls for Awwwards-class scroll choreography, photorealistic 3D product reveals, architectural/spatial scroll walkthroughs, interactive WebGL scenes, or high-impact editorial storytelling. Normal functional UIs stay lean without loading this module; cinematic builds attach it in cascade across **PLAN 1 → PLAN 3** while `SKILL.md` continues to govern aesthetic restraint (brand-adaptive geometry, clean human copy, ergonomic `11px` WebKit + Firefox `thin` custom scrollbar, invisible technical states, **16-Rule Reversible Mobile Shield**, and real 3D ARIA accessibility). Pair with [shader-and-framer-craft.md](shader-and-framer-craft.md) for zero-dependency WebGL background shaders and Framer Motion choreography.

---

## Triple-Track Real 3D & 3-Path Asset Strategy (Total Fake-3D Ban — R12)

Code alone can direct **100% of scroll choreography** (Lenis + GSAP ScrollTrigger, pinning, live chapter indices, SVG technical blueprints, 2.5D parallax, WebGL camera tracks, and frame-by-frame `<canvas>` scrubbing), but pure code **cannot** invent photorealistic film frames or studio-sculpted 3D meshes. **TOTAL FAKE-3D BAN (`R12` AUTO-VETO):** Never simulate 3D objects with CSS/SVG rectangles, flat SVG hexagons, CSS `preserve-3d` mock boxes, unreplaced `.splinecode` placeholders, or raw Three.js primitives (`BoxGeometry`, `CylinderGeometry`, `SphereGeometry`, `ConeGeometry`, `TorusGeometry`) with floating labels on top. Restrict raw primitives strictly to invisible hit-zones, shadow-catcher floors, or explicitly requested pure geometric abstractions.

Before writing a single line of motion code in **PLAN 2**, declare **one primary Track/Path** (for full PLAN C 3D code recipes, load [plan-c-3d-iframe-stage.md](plan-c-3d-iframe-stage.md)):

| Track / Path | When to Choose (Intent-Driven Dual-Primary) | Engineering & Asset Pipeline (100% Free) | Hard Guardrails |
| --- | --- | --- | --- |
| **Track 3A / Path B *(Dual-Primary — Objects & `--strict-csp`)* — Local CC0 `.glb` First + Blender MCP + Studio PBR** | **Default primary for 3D objects & physical subjects** (products, vehicles, trophies, buildings, robots, hardware), spline camera flights (`CatmullRomCurve3`), raycasted hotspots, and **`--strict-csp`** | Zero-login local `.glb`/`.gltf` in `public/models/` from **Poly Pizza (`poly.pizza`)**, **Kenney (`kenney.nl`)**, **Quaternius (`quaternius.com`)**, **Smithsonian 3D (`3d.si.edu`)**, **NASA 3D (`nasa3d.arc.nasa.gov`)**, **Sketchfab (`Downloadable + CC0/CC-BY`)**, or local **Blender MCP** *(Khronos demo models strictly banned)* | **HARD BAN on primitive sculpting & Khronos demo models (`R12`)**; mandatory Studio PBR (`MeshStandardMaterial`/`MeshPhysicalMaterial`), `PMREMGenerator` + `RoomEnvironment` or CC0 HDRI from **Poly Haven**, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `dpr <= 2`, explicit `.dispose()` |
| **Track 1 *(Dual-Primary — Interactive Motion & Camera Rigs)* — Spline Studio (`Templates → Motion` / `Community`)** | **Default primary for interactive rigged 3D scenes, Spline motion templates, and Depth-Sandwich 3D heroes** | **Mandatory Browser Hold** (zero premature `browser_close`), human login reassurance, `Community` + `Templates → Motion` → `Remix` → **Strategy A (Preferred):** export local `.glb` (`Export → 3D Format → GLTF / GLB`, freeing slot only after verification + user consent); OR **Strategy B:** 1 dedicated active `<spline-viewer>` cloud `.splinecode` slot (never deleted, zero dead URLs!) | Loading poster/skeleton until `load-complete`; `events-target="local"` + `pointer-events: none` default + `role="region"` + `aria-expanded` `"Inspect 3D"` + working `Reset View` + ARIA focus trap + `ESC` + `aria-live="polite"` + 2-step `verifyReal3dRender()` proof + zero HUD/text overlap (`R13`) |
| **Track 2 / Path A — Keyframe-to-Exploded-View & Seam-Locked Camera Connectors → FFmpeg Canvas Scrubbing** | Photorealistic product reveals, exploded views, multi-act architectural growth, interior walkthroughs | **Start/End Keyframes** + **Seam-Locked Camera Connectors** (last rendered frame of Scene `N` → first rendered frame of Scene `N+1`) → **FFmpeg** Desktop (`1920px` 30fps `.webp`) + **dedicated native `9:16` portrait chain on Mobile** (`720px`, `-g 4`, `15fps`, `stillMobile` frame-0 posters) | Alpha-enabled `getContext('2d')`, `dpr <= 2`, mathematical `drawCover`, non-blocking `img.decode()` preloader, nearest-frame fallback — never fall back to fake 3D cubes |
| **Path C — 2.5D / SVG Blueprint / Kinetic Editorial UI *(100% Pure Code)*** | Zero external video/3D assets, fast-loading editorial launches, architectural schematics, fashion/editorial magazines | Depth-Sandwich hero layering, precision technical SVG schematics (`stroke-dasharray`/`stroke-dashoffset`), geometric `clip-path` aperture wipes, Z-depth multi-layer parallax, scroll-synced palette alchemy | Lean SVG anchor counts; GPU-only properties (`transform`, `opacity`, `clip-path`, `stroke-dashoffset`); `overflow-x: clip` (never `overflow: hidden` above `position: sticky`) |

---

## WebLove / Awwwards Architectural Storytelling Signatures

Distilled from live Playwright analysis of award-caliber 3D/editorial scroll websites — apply these compositional grammars while honoring `SKILL.md` craft rules (brand-adaptive geometry, zero fake AI micro-copy filler):

1. **Depth-Sandwich Hero Composition:** Layer strictly along Z-depth: *(Z0)* Full-bleed color field or atmospheric canvas → *(Z1)* Massive full-width display typography → *(Z2)* Hero 3D model / cut-out product overlapping the display type → *(Z3)* Razor-clean architectural header/footer chrome.
2. **Multi-Chapter Pinned Narrative Acts:** Divide long scroll experiences into 3–5 unmistakable chapters (e.g., *Arrival / Context* → *Technical Blueprint / Mechanism* → *Transformation / Assembly* → *Detail / Material Proof* → *Handover / Primary CTA*). Use real scroll-synced chapter indices (`01`..`05`) ONLY when tied to actual narrative sections — never decorative fake telemetry.
3. **Split-Band Structural Contrast:** Alternate stark editorial surfaces (e.g., architectural concrete/alabaster upper canvas ↔ deep obsidian specification band with crisp `1px` structural gridlines and live-drawing technical SVG cross-sections) to pace visual energy.
4. **Lateral Focal Breathing Room:** Never center-stack text cards over the middle of a rising building, 3D product, or animated focal subject. Pin concise editorial copy in calibrated lateral margins (`left`/`right` or bottom-left corner) so the center visual spectacle stays 100% unobstructed.
5. **Scroll-Driven Palette & Surface Alchemy:** Transition background fields, ink contrast, and interactive swatches smoothly across product flavors, fabrics, or architectural daylight phases while preserving WCAG contrast (`>= 4.5:1` body, `>= 3:1` display) at every scroll stop.

---

## Motion Phase 1 — Visual Grounding & Reverse Engineering (Playwright MCP)

Execute inside **PLAN 1** before locking the Design Contract. **Never choreograph motion from memory:**

1. Open 2–3 real high-craft live sites via **Playwright MCP** (`browser_navigate`) — e.g., **Awwwards** SOTD/Developer winners, **GSAP Showcase**, **Codrops** demos, **Godly.website** interactive builds.
2. Resize to Desktop (`1440×900`) and scroll programmatically from `0%` → `100%` using zero-token DOM evaluation, while honoring the **Smart Vision Budget (max 6–8 screenshots total per round)**: capture `browser_take_screenshot` only at decisive structural stops (e.g. `0%`, `50%`, `100%`, 2 captures/site across 3 sites) and visually inspect them with `read_file` to study pacing, negative space, contrast shifts, and focal framing.
3. Reverse-engineer real structural & kinetic parameters via `browser_evaluate`:
   ```js
   () => {
     const h1 = document.querySelector('h1');
     const body = document.body;
     const pinned = [...document.querySelectorAll('*')].filter(el => {
       const pos = getComputedStyle(el).position;
       return pos === 'sticky' || pos === 'fixed';
     }).slice(0, 12).map(el => ({
       tag: el.tagName,
       cls: String(el.className || '').slice(0, 50),
       position: getComputedStyle(el).position,
       zIndex: getComputedStyle(el).zIndex,
       height: Math.round(el.getBoundingClientRect().height)
     }));
     return {
       docHeight: document.documentElement.scrollHeight,
       scrollRatioVh: +(document.documentElement.scrollHeight / window.innerHeight).toFixed(2),
       h1Font: h1 ? `${getComputedStyle(h1).fontFamily} | ${getComputedStyle(h1).fontSize} / ${getComputedStyle(h1).lineHeight}` : 'none',
       bodyFont: `${getComputedStyle(body).fontFamily} | ${getComputedStyle(body).fontSize}`,
       bg: getComputedStyle(body).backgroundColor,
       pinned
     };
   }
   ```
4. **Transfer ONLY structural & kinetic lessons** (section scroll budgets, pin cadence, easing feel, typographic ratios, contrast architecture). Never copy proprietary copy, copyrighted media, or source code.

---

## Motion Phase 2 — Production-Grade Motion Engine (Zero LLM Motion Bugs)

### 1. Locked Smooth Scroll + ScrollTrigger Synchronization
Never attach heavy frame renders to raw `window.addEventListener('scroll')`. Always lock **Lenis** onto the **GSAP ticker**:

```js
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
let tick = null;

if (!prefersReduced) {
  lenis = new Lenis({
    lerp: 0.08,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false, // Preserve native crisp touch momentum on mobile
  });

  lenis.on('scroll', ScrollTrigger.update);
  tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

// Cleanup on SPA/React unmount:
// if (tick) gsap.ticker.remove(tick);
// lenis?.destroy();
```

> **Lifecycle Rule:** Always call `ScrollTrigger.refresh()` after fonts settle (`document.fonts.ready`), after the preloader unlocks, and on debounced viewport resize. In SPAs/React, wrap triggers inside `gsap.context()` and call `ctx.revert()`, `gsap.ticker.remove(tick)`, and `lenis?.destroy()` on unmount.

### 1B. Deterministic `gsap.context()`, `ScrollTrigger.batch()` & `Flip` Layout Transitions
Use these three GSAP primitives so complex card grids, filterable galleries, and SPA route mounts stay 60fps, leak-free, and `prefers-reduced-motion`-safe:

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, Flip);

export function mountChoreography(rootEl) {
  const ctx = gsap.context(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { reduced } = context.conditions;
        if (reduced) {
          gsap.set('[data-batch-item]', { opacity: 1, y: 0, clearProps: 'transform' });
          return;
        }

        // Batched card/grid reveals: coalesces rapid scroll without creating conflicting tweens
        gsap.set('[data-batch-item]', { opacity: 0, y: 24 });
        ScrollTrigger.batch('[data-batch-item]', {
          interval: 0.1,
          batchMax: 4,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: 'power3.out',
              stagger: 0.08,
              overwrite: 'auto',
            }),
        });
      }
    );
  }, rootEl);

  return () => ctx.revert(); // Deterministic cleanup of all tweens, ScrollTriggers & matchMedia
}

// FLIP state transition for filterable grids, view toggles, or card-to-detail expansion
export function transitionLayoutWithFlip(targets, mutateDom) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    mutateDom();
    return;
  }
  const state = Flip.getState(targets, { props: 'opacity,borderRadius' });
  mutateDom();
  Flip.from(state, {
    duration: 0.45,
    ease: 'power3.out',
    stagger: 0.04,
    absolute: true,
    nested: true,
    prune: true,
  });
}
```

### 2. HiDPI `<canvas>` + Mathematical `object-fit: cover` + Staged RAM Preloader (Path A)
Prevent blurry Retina output, subpixel seams, stretched frames, blocking preloaders, and blank-flash scrubbing:

```js
const canvas = document.getElementById('stage-canvas');
// Keep alpha enabled so transparent .webp frames blend seamlessly onto OKLCH page backgrounds
const ctx = canvas.getContext('2d');
const isMobile = window.matchMedia('(max-width: 767px)').matches;
const FRAME_COUNT = isMobile ? 60 : 140;
const FRAME_DIR = isMobile ? './frames-mobile' : './frames-desktop';
const frames = new Array(FRAME_COUNT);
const state = { frame: 0 };
let viewW = 0;
let viewH = 0;

const frameUrl = (i) => `${FRAME_DIR}/frame_${String(i + 1).padStart(4, '0')}.webp`;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  viewW = width;
  viewH = height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderFrame(Math.round(state.frame));
}

function drawCover(img) {
  if (!viewW || !viewH || !img?.naturalWidth) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = viewW / viewH;
  let rw, rh, ox, oy;
  if (imgRatio > canvasRatio) {
    rh = viewH; rw = rh * imgRatio; ox = (viewW - rw) / 2; oy = 0;
  } else {
    rw = viewW; rh = rw / imgRatio; ox = 0; oy = (viewH - rh) / 2;
  }
  ctx.clearRect(0, 0, viewW, viewH);
  ctx.drawImage(img, ox, oy, rw, rh);
}

function renderFrame(index) {
  const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
  // Fallback to nearest already-decoded frame so scrubbing never flashes blank
  for (let offset = 0; offset < FRAME_COUNT; offset++) {
    const candidate = frames[clamped - offset] || frames[clamped + offset];
    if (candidate?.complete && candidate.naturalWidth > 0) {
      drawCover(candidate);
      return;
    }
  }
}

async function decodeFrame(i) {
  const img = new Image();
  img.decoding = 'async';
  img.src = frameUrl(i);
  try {
    await img.decode();
    frames[i] = img;
  } catch {
    // Missing frame stays null; nearest-frame fallback protects visual continuity
  }
}

async function streamRemainingFrames(startIndex) {
  for (let i = startIndex; i < FRAME_COUNT; i += 6) {
    await Promise.all(
      Array.from({ length: Math.min(6, FRAME_COUNT - i) }, (_, k) => decodeFrame(i + k))
    );
  }
}

// Staged RAM Preloader: resolves immediately once critical keyframes are RAM-decoded,
// while remaining frames stream asynchronously in the background without blocking scroll.
async function bootSequence(onProgress) {
  const criticalCount = Math.min(24, FRAME_COUNT);
  let loaded = 0;
  await Promise.all(
    Array.from({ length: criticalCount }, (_, i) =>
      decodeFrame(i).then(() => onProgress?.(++loaded / criticalCount))
    )
  );
  resizeCanvas();
  renderFrame(0);
  const ro = new ResizeObserver(resizeCanvas);
  ro.observe(canvas);
  void streamRemainingFrames(criticalCount);
  if (!prefersReduced) {
    gsap.to(state, {
      frame: FRAME_COUNT - 1,
      snap: 'frame',
      ease: 'none',
      scrollTrigger: {
        trigger: '#story-track',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        invalidateOnRefresh: true,
        fastScrollEnd: true,
      },
      onUpdate: () => renderFrame(Math.round(state.frame)),
    });
  }
  return () => ro.disconnect();
}
```

### 3. Ready-to-Run FFmpeg Video-to-WebP Pipeline (AI Video or Blender MCP Render)
Ship this exact script alongside any Path A build so the user can convert any `.mp4` / `.mov` / Blender frame render into production-ready Desktop + Mobile `.webp` sequences in seconds:

```sh
# Desktop tier: 1920px wide, 30fps, high-efficiency WebP (~35-80KB/frame)
mkdir -p public/frames-desktop public/frames-mobile
ffmpeg -y -i input.mp4 \
  -vf "fps=30,scale=1920:-2:flags=lanczos" \
  -c:v libwebp -lossless 0 -compression_level 5 -q:v 78 \
  public/frames-desktop/frame_%04d.webp

# Mobile tier: 720px wide, 15fps (half RAM footprint, crisp on 390px/360px screens)
ffmpeg -y -i input.mp4 \
  -vf "fps=15,scale=720:-2:flags=lanczos" \
  -c:v libwebp -lossless 0 -compression_level 5 -q:v 72 \
  public/frames-mobile/frame_%04d.webp
```

> **Local Blender MCP Automation (100% Free Open-Source):** When a local Blender MCP is connected, script deterministic camera orbits, architectural floor-by-floor reveals, or studio lighting setups in Blender, render an image sequence or `.glb` (Draco-compressed via `gltf-transform`), and feed the output straight into Path A or Path B.

### 4. Real-Time 3D Spline Camera & Cleanup Pattern (Path B)
- Use `THREE.CatmullRomCurve3` for smooth scroll-linked camera paths; update a scalar `targetProgress` in ScrollTrigger and `lerp` `currentProgress += (targetProgress - currentProgress) * 0.08` inside `requestAnimationFrame`.
- Clamp pixel ratio: `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))`.
- Compress all `.glb` models with Draco + KTX2/WebP textures; set `pointer-events: none` on full-bleed background WebGL canvases (or enable raycasting exclusively on deliberate interactive surfaces).
- Dispose every geometry, material, texture, and `renderer.dispose()` on route exit.
- On `prefers-reduced-motion: reduce`, freeze on the hero keyframe/camera angle and disable pinning/scrubbing cleanly while keeping all narrative text immediately readable.

### 5. SVG Technical Blueprint & `clip-path` Kinetic Patterns (Path C)
- Measure real path length (`const len = path.getTotalLength()`) before setting `strokeDasharray = len` and `strokeDashoffset = len` → animate to `0` on ScrollTrigger.
- Use `will-change: clip-path, transform` sparingly on active reveal panels and clear after completion.
- Pair `position: sticky` with `overflow-x: clip` (NEVER `overflow-x: hidden`, which silently kills `position: sticky`!).

---

## Motion Phase 3 — Automated Anti-AI-Slop Scroll-Audit Loop (Playwright MCP)

Mandatory before declaring ANY cinematic/scroll build complete in **PLAN 3**. Start the local dev server, attach Playwright MCP, and run the complete audit loop:

### Step 1 — Zero Console & Network Errors Gate
Check `browser_console_messages` and `browser_network_requests`:
- **0** `console.error` or uncaught `pageerror` exceptions;
- **0** HTTP responses with `status >= 400` (catches missing `.webp` frames, `.glb` models, fonts, or shaders immediately).

### Step 2 — Smart Vision Budget Scroll Sweep (Programmatic DOM `0%–100%` + Key Visual Captures `0%`, `50%`, `100%`)
Run inside the **PLAN 3 Verification Isolation Subagent (`invoke_subagent`)** across Desktop (`1440×900`) and Mobile (**Flagship 6.9" `440×956`** + **Compact `360×800`**):
1. Wait for preloader completion and `document.fonts.ready`.
2. Load the **single-source-of-truth Computed-DOM & R12 Probe** from `scripts/dom-audit-probe.mjs` (never duplicate the audit probe inline) and execute it programmatically across `[0, 0.2, 0.4, 0.6, 0.8, 1.0]` (scrolling to `Math.round((document.documentElement.scrollHeight - window.innerHeight) * p)` and waiting `450ms` for Lenis/GSAP scrub and canvas redraw):
   ```sh
   # Print pure self-contained JS arrow function for Playwright MCP `browser_evaluate`:
   node "<SKILL_DIR>/scripts/dom-audit-probe.mjs" --print-dom-probe

   # Print Playwright R12 2-step Real 3D Render Proof function (when 3D stage is present):
   node "<SKILL_DIR>/scripts/dom-audit-probe.mjs" --print-r12-probe
   ```
   ```js
   // Or import directly in Playwright Node runners:
   import { runComputedDomAudit, verifyReal3dRender } from '<SKILL_DIR>/scripts/dom-audit-probe.mjs';

   const audit = await page.evaluate(runComputedDomAudit, { allowPills: false, allowTelemetryData: false });
   // When PLAN C / WebGL / <spline-viewer> is active:
   const r12 = await verifyReal3dRender(page, { targetUrl: 'http://localhost:3000' });
   ```
3. **Smart Vision Budget (Max 6–8 Screenshots per Round):** Capture `browser_take_screenshot` ONLY at key stops **`0%`, `50%`, `100%`** on Desktop (`1440×900`), Flagship 6.9" (`440×956`), and Compact (`360×800`) — visually inspecting those max 6–8 captures via `read_file` instead of 30+ images.

### Step 3 — Fix-and-Reverify Loop
If **ANY** automated assert fails (`horizontalOverflowPx > 0`, `stuckInvisible.length > 0`, `fake3dStageHits.length > 0`, `splineViewerAudit.issues.length > 0`, `blankCanvases.length > 0`, `r12.pass === false`, `hudTextOverlaps.length > 0`, `textOverTextOverlaps.length > 0`, `pillControls.length > 0`, `!customScrollbar.ok`, `a11yTreeSummary.unlabeledIconButtons.length > 0`, `a11yTreeSummary.headingSkips.length > 0`, `!a11yTreeSummary.hasForcedColorsSafeFocus`, console/network error) OR any captured screenshot reveals visual slop (illegible copy over frames, blank WebGL canvas on screenshot when `webglCanvasesNotice.length > 0`, white flash between chapters, jank, native grey scrollbar, AI micro-copy filler):
1. Patch the root cause (never mask it with fake delays or weakened asserts);
2. Re-run `ScrollTrigger.refresh()` checks and repeat the **entire** `0%`–`100%` Desktop + Mobile sweep until every single stop passes cleanly.

---

## Executable Known Regression Blacklist (Mandatory Playwright Asserts)

Every entry maps **1:1** to `SKILL.md`'s **Known Regression Blacklist (`R1`–`R13` + `R14+`)**:

| ID | Regression Failure Mode | Mandatory Prevention & Playwright Assert |
| --- | --- | --- |
| **R1** | **ScrollTrigger Pin Jump / Layout Shift** | Lock `Lenis` onto `gsap.ticker` (named `tick` callback), disable `lagSmoothing(0)`, call `ScrollTrigger.refresh()` after fonts, preloader, & resize; assert zero unexpected scroll snap/jump between `20%` and `60%` stops. |
| **R2** | **Broken `z-index` Stacking** | Enforce strict layer ladder (`canvas/iframe: 0`, `section-content: 10`, `sticky-header: 40`, `modal/sheet: 60`, `preloader: 90`); assert primary links/buttons receive real `elementFromPoint()` hit-tests. |
| **R3** | **White / Blank Flash Between Chapters** | Match `html`/`body` background to chapter-0 OKLCH tone, use nearest-decoded-frame fallback in `renderFrame()`, and assert `blankCanvases.length === 0` (zero `solid-white-flash` / `solid-black` / `fully-transparent` / `webgl-context-lost` hits) at every stop. |
| **R4** | **Blurry or Non-Resizing `<canvas>`** | Recompute `canvas.width/height` with `dpr <= 2` + logical `viewW`/`viewH` `drawCover()` inside `ResizeObserver`; assert `canvas.width >= Math.round(rect.width)` across reversible `browser_resize` transitions. |
| **R5** | **Fast-Scroll Ghost Elements (`opacity: 0`)** | Set `fastScrollEnd: true` + `invalidateOnRefresh: true` on GSAP ScrollTriggers; assert `stuckInvisible.length === 0` (including ancestor wrappers) across programmatic `0%–100%` probes. |
| **R6** | **`overflow: hidden` Breaking `sticky` / Phantom Horizontal Scroll** | Use `overflow-x: clip` on page wrappers (never `overflow: hidden` above sticky elements or glowing controls); assert `horizontalOverflowPx === 0` at `1440`, `440` (6.9"), `390`, `360`, and `844×390`. |
| **R7** | **Uncontracted Pill Relapse (`rounded-full` / `9999px`)** | Assert `count-finish.mjs` `pill-geometry === 0` and Playwright `pillControls.length === 0` unless `--allow-pills` is contracted (Native M3/SwiftUI, playful brand, existing capsule system, or explicit opt-in). |
| **R8** | **Fake AI Copy Relapse** | Assert `count-finish.mjs` `ai-microcopy-filler === 0` and Playwright `aiFillerCopyHits.length === 0` (zero `ID-0000`, `//`, `LIVE PREVIEW`, and zero fake telemetry outside `--allow-telemetry-data`). |
| **R9** | **Unstyled or Too-Narrow Scrollbar Relapse** | Assert `::-webkit-scrollbar` at `10px–12px` (`11px`, `>= 3:1` contrast) AND Firefox `scrollbar-width: thin; scrollbar-color` inside `@supports not selector(::-webkit-scrollbar)`, with Playwright `customScrollbar.ok === true`. |
| **R10** | **Visible Debug / State-Switcher Panel Relapse** | Assert `count-finish.mjs` `visible-debug-panel === 0` and Playwright `visibleDebugControls.length === 0`; technical states stay strictly behind the scenes. |
| **R11** | **Reversible Resize, 6.9" Ergonomics & 3D Scroll/A11y** | Assert reversible loop `1440×900 → 440×956 (6.9") → 390×844 → 360×800 → 844×390 → 1440×900` preserves `0` overflow, intact canvas/pins, lower-42% 6.9" thumb arc, wheel scroll pass-through over 3D stages, AND full 3D ARIA focus trap / `ESC` / `aria-live="polite"` (see [plan-c-3d-iframe-stage.md](plan-c-3d-iframe-stage.md)). |
| **R12** | **Total Fake-3D Ban & 2-Step Real 3D Render Proof (AUTO-VETO)** | Ban simulating 3D with CSS/SVG rectangles, flat SVG hexagons, raw Three.js primitives (`BoxGeometry`/`CylinderGeometry`/`SphereGeometry`/`ConeGeometry`/`TorusGeometry`) with floating labels, or unreplaced `.splinecode` placeholders. Enforce **Intent-Driven Dual-Primary 3D Routing** (**Track 3A Local CC0 `.glb` First** for objects/products/vehicles/trophies/buildings/hardware & `--strict-csp`; **Track 1 Spline + Mandatory Browser Hold** for interactive motion/camera rigs with Strategy A local `.glb` export or Strategy B 1 undeleted slot + poster; or **Track 2 Seam-Locked Canvas**) and prove real 3D rendering via `verifyReal3dRender()` in `scripts/dom-audit-probe.mjs` — **(1) Network Asset Gate** (`.splinecode`/`.glb`/`.gltf`/`.hdr` `status === 200 && byteLength > 1024`, awaiting `Promise.allSettled(pending)`) + **(2) GPU Compositor Node Screenshot** (pixel variance `> 0`, zero `canvas.toDataURL()`/`gl.readPixels()`), plus `fake3dStageHits.length === 0` and `splineViewerAudit.issues.length === 0`. |
| **R13** | **Zero Text-Over-Text & 3D HUD/Label Overlap (Smart Filter AUTO-VETO)** | Assert via `runComputedDomAudit()` (`scripts/dom-audit-probe.mjs`) with the **Smart Anti-False-Positive Filter** (ignoring inactive GSAP chapters `opacity < 0.08`/`visibility: hidden`, excluding `header`/`nav`/`[data-sticky-chrome]` during `window.scrollY > 0`, requiring `> 2px` intersection in both width & height) that `hudTextOverlaps.length === 0` and `textOverTextOverlaps.length === 0`. |
| **R14+** | **`[User Custom Regression Slot]`** | *Mirror any custom regressions appended to `SKILL.md`'s `R14+` slot as blocking assertions in this Phase 3 loop.* |
