# Editorial Vector Diagrams, Hand-Drawn Sketches & HTML Presentation Decks (v8.0.0)

> **Phase-Scoped Progressive Disclosure:** Load this playbook on demand when the user asks for **architecture diagrams, data-flow schematics, sequence/state diagrams, exploded `2:1` axonometric teardowns, hand-drawn / whiteboard sketch diagrams (`--style hand-drawn`, `.excalidraw`), technical charts, or browser-based `16:9` HTML slide decks**. Pair with `scripts/design-intel.mjs` OKLCH tokens and `scripts/count-finish.mjs` (including `svg-diagram-a11y`, `rigid-100vh`, and `ai-digital-footprint`).

---

## 1. Editorial Vector Diagrams (HTML + Inline SVG — Zero Mermaid Slop, Zero Raster Diagrams)

Never ask an image generator to produce architecture diagrams, flowcharts, or technical schematics (raster generators mangle labels, arrows, and typography), and never ship raw default Mermaid/PlantUML boxes with automatic tangled routing. Author **clean, self-contained HTML + inline `<svg>`** using the project's locked OKLCH tokens.

### When to Draw vs. When to Delete
- **Before drawing, ask:** *Would a 3-column Markdown/HTML table or one tight paragraph communicate this faster?* If yes, skip the diagram.
- **Deletion is the highest-craft move:** Merge nodes that always travel together, delete arrows already implied by spatial proximity, and enforce a **target complexity budget of `<= 9` nodes, `<= 12` connectors, and `<= 2` focal-accent nodes** per diagram. Above that ceiling, split cleanly into an **Overview Diagram** + a **Detail Diagram**.

### Core Visual Grammar (Aligned with `anti-ui-slop` v6.2.0)
1. **Strict 4px Structural Grid & Flat Hairlines:** Place every node origin (`x`, `y`), width, height, padding, and gap on multiples of `4px`. Use matte OKLCH surface fills (`--surface-0`, `--surface-1`, `--surface-2`), crisp **`1px` structural strokes (`--border` / `--ink`)**, and restrained corner radii (`rx="0"` to `rx="6"` — zero `rounded-2xl` bubbles, **zero blurred drop shadows**).
2. **Single Editorial Accent (`<= 2` Focal Nodes):** Reserve the single locked `--accent` color exclusively for **1–2 focal nodes or the primary critical path**. Everything else stays in `--ink`, `--muted`, and `--surface-*`. Accenting 5+ nodes destroys visual signal.
3. **Typography & Contrast Discipline:**
   - Primary diagram ink on ground **`>= 7:1`**, secondary/sublabel ink **`>= 4.5:1`**, borders/connectors **`>= 3:1`**.
   - Display title in the locked display face (multilingual-safe `1.04–1.10` leading; `0.95` only `--lang en`), node names in the body sans (`weight 600`), technical paths/ports/endpoints/types in monospace (never blanket monospace for human prose).
4. **Six Non-Negotiable Connector Rules:**
   - **Orthogonal routing only:** Straight `<line>` when aligned on `x` or `y`; rounded right-angle `<path>` elbows (`r = 6..8px`) when off-axis — **zero diagonal slants**.
   - **Draw arrows BEFORE boxes** in SVG DOM order so connector strokes never cut across node borders or fills.
   - **Opaque label masks:** Place every connector label (concise, `<= 16` chars, horizontal — **never** vertical `writing-mode`) on an opaque `fill="var(--surface-0)"` masking `<rect>` positioned `6–10px` clear of the stroke, never colliding with any node drawn after it.
   - **Zero shared or stacked strokes:** Offset parallel connectors by `>= 12px`; use a small bridge/hop if one crossing is unavoidable.
   - **Fanned attachment points:** Distribute `N` arrows entering one edge evenly at `L * k / (N + 1)` (`>= 12px` apart).
   - **No transit behind non-endpoint boxes:** Reroute around intervening nodes (only if geometrically impossible, dash `4,3` and place the label on the visible segment).
5. **Exploded Axonometric (`2:1`) Teardowns & Layer Stacks:**
   - For hardware teardowns, multi-tier architecture stacks, or spatial plans, project cleanly on an exact **`2:1` isometric/axonometric ratio (`dx = 2 * dy`)** so every parallel edge aligns crisply on the `4px` pixel grid with zero perspective distortion.
   - Differentiate top, left, and right faces using 3 calibrated steps of the OKLCH `--surface-0..3` ladder (never heavy gradients or fake drop shadows), with orthogonal horizontal leader callouts terminating in crisp `2px` end ticks outside the silhouette.
6. **Mermaid / `.drawio` / Excalidraw Import Rule:** Extract only topology, labels, and grouping from existing diagrams — **discard source coordinates, fonts, and styling** and redraw cleanly onto the `4px` editorial grid, reporting any merged or split nodes.

### Native SVG Accessibility & Responsive Wrapper Contract (`svg-diagram-a11y` Compliant)

Every `<svg>` diagram (`>= 200px`) **MUST** include `role="img"`, `aria-labelledby`, a first-child `<title>`, and `<desc>`, wrapped in a local `overflow-x: auto` container so narrow mobile screens (`360×800`) scroll the diagram horizontally inside its own frame without triggering page-level `horizontalOverflowPx > 0`:

```html
<figure class="diagram-frame" style="overflow-x: auto; border: 1px solid var(--border); background: var(--surface-0); padding: 16px;">
  <svg
    role="img"
    aria-labelledby="checkout-flow-title checkout-flow-desc"
    viewBox="0 0 880 420"
    style="display: block; width: 100%; min-width: 720px; height: auto;"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title id="checkout-flow-title">Order Validation and Payment Pipeline</title>
    <desc id="checkout-flow-desc">
      Client request passes through API Gateway to Inventory Reservation and Payment Capture,
      writing confirmed orders to Ledger DB with dead-letter retry on timeout.
    </desc>
    <!-- 1. Background / zone groups first -->
    <!-- 2. Orthogonal connectors & opaque-masked labels second -->
    <!-- 3. Node boxes & typography last (always on top of strokes) -->
  </svg>
  <figcaption style="margin-top: 12px; font-size: 14px; color: var(--muted);">
    Figure 1 — Synchronous reservation path highlighted in accent; async retry dashed.
  </figcaption>
</figure>
```

### Mandatory Diagram Anti-Collision Verification (PLAN 3)
- **Static Frame Completeness:** Never hide core diagram facts behind hover tooltips or click disclosures — the default no-JS frame must carry 100% of the diagram's meaning for PNG export, print, and `prefers-reduced-motion`.
- **Static & Live Checks:** Run `scripts/count-finish.mjs` (verifying `0` `svg-diagram-a11y` warnings) and verify in Playwright (`browser_evaluate` + `browser_take_screenshot` + `read_file`) that:
  1. Zero `<rect>`/`<text>` bounding boxes overlap unintended peers (`getBoundingClientRect()` intersection `> 2px`);
  2. Zero text clips at `viewBox` edges;
  3. Horizontal legend strip sits cleanly below the diagram with `>= 48px` clearance;
  4. Mobile `360×800` keeps `horizontalOverflowPx === 0` at the document root while allowing crisp local horizontal pan inside `.diagram-frame`.

---

## 1B. Hand-Drawn Sketch Diagrams (`--style hand-drawn` — Organic SVG + Optional `.excalidraw` v2 Export)

Auto-activate this mode whenever the user requests a **"hand-drawn diagram"**, **"diagramma a mano"**, **"sketch architecture"**, **"whiteboard diagram"**, or passes `--style hand-drawn`. Unlike the rigid `1px` orthogonal blueprint above, this mode renders tactile, human-inked vector diagrams while preserving full contrast, accessibility, and `<= 9` node discipline.

### Hand-Drawn Visual & Geometry Standards (Excalidraw-Calibrated)
1. **Deterministic Double-Pass Organic Strokes:** Render solid shapes and connectors with **two slightly offset cubic-Bézier `<path>` passes** (using a deterministic per-element `seed` so re-renders never jitter):
   - Primary pass: `stroke-width="1.8"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, corner bowing/perturbation `±0.8–1.4px` (equivalent to Excalidraw `roughness: 1` *Artist* mode; reserve `roughness: 2` *Cartoonist* only for loose brainstorms).
   - Secondary pass: `stroke-width="1.25"`, `opacity="0.72"`, independently jittered `±1.2px` while keeping vertices anchored near corners (`preserveVertices: true`) so box joints never split apart.
   - **Dashed/Dotted Connectors:** Disable double-pass stroke on dashed/dotted paths and bump `stroke-width` by `+0.5px` so dashes stay legible without overlapping into muddy smears.
2. **Soft Non-Rigid Corners & Organic Arrowheads:** Replace rigid `90°` SVG `<rect>` corners with gently bowed quadratic/cubic curves (`rx` proportional to the shorter side). Draw arrowheads as **two distinct hand-inked open-V wing strokes** (asymmetric by `±1.5°`–`2.5°` with `stroke-linecap="round"`), never a stamped geometric `<marker>` triangle.
3. **High-Contrast OKLCH Ink (`>= 7:1`) & Max 1 Highlighter Accent:**
   - Ground (`--surface-0`): warm drafting paper (`#F8F6F0` / OKLCH) or dark chalkboard (`#111317`); primary ink (`--ink`) **`>= 7:1`** contrast (`#17181B` on light, `#F2F1EC` on dark); secondary captions (`--muted`) **`>= 4.5:1`**.
   - Reserve **at most 1 highlighter accent color** (rendered as a subtle `45°` diagonal hachure fill with `hachureGap = strokeWidth * 4`, `fill-opacity="0.22"`, or a soft translucent marker underline) for the 1–2 focal nodes or critical path.
4. **Accessible Markup & Optional `.excalidraw` v2 File:**
   - Every hand-drawn inline `<svg>` MUST carry `role="img"`, `aria-labelledby`, `<title>`, and `<desc>` inside an `overflow-x: auto` `<figure>` (passing `svg-diagram-a11y` with `0` warnings).
   - When the user wants an editable whiteboard file, also emit a valid `.excalidraw` JSON v2 scene ready to open directly in Excalidraw:
     ```json
     {
       "type": "excalidraw",
       "version": 2,
       "source": "https://excalidraw.com",
       "elements": [
         {
           "id": "node-gateway",
           "type": "rectangle",
           "x": 120,
           "y": 140,
           "width": 200,
           "height": 84,
           "strokeColor": "#17181B",
           "backgroundColor": "#D9F0E3",
           "fillStyle": "hachure",
           "strokeWidth": 2,
           "strokeStyle": "solid",
           "roughness": 1,
           "opacity": 100,
           "seed": 41827,
           "roundness": { "type": 3 },
           "created": 1733529600000
         },
         {
           "id": "arrow-gw-worker",
           "type": "arrow",
           "x": 324,
           "y": 182,
           "width": 116,
           "height": 0,
           "points": [[0, 0], [58, -4], [116, 0]],
           "strokeColor": "#17181B",
           "strokeWidth": 2,
           "strokeStyle": "solid",
           "roughness": 1,
           "seed": 91204,
           "startArrowhead": null,
           "endArrowhead": "arrow",
           "created": 1733529600000
         }
       ],
       "appState": {
         "gridSize": 20,
         "viewBackgroundColor": "#F8F6F0"
       },
       "files": {}
     }
     ```
   - **Minimal Zero-Dep Organic SVG Box Helper (for inline HTML+SVG hand-drawn diagrams):**
     ```js
     function seededNoise(seed) {
       let s = seed >>> 0;
       return () => {
         s = (s * 1664525 + 1013904223) >>> 0;
         return (s / 4294967296) * 2 - 1;
       };
     }
     function handDrawnRectPaths(x, y, w, h, seed = 101, roughness = 1) {
       const rand = seededNoise(seed);
       const j = (scale = 1) => Number((rand() * 1.3 * roughness * scale).toFixed(2));
       const pass = (amp) => {
         const x1 = x + j(amp), y1 = y + j(amp);
         const x2 = x + w + j(amp), y2 = y + j(amp);
         const x3 = x + w + j(amp), y3 = y + h + j(amp);
         const x4 = x + j(amp), y4 = y + h + j(amp);
         return [
           `M ${x1} ${y1}`,
           `Q ${(x1 + x2) / 2} ${y1 + j(amp * 1.4)} ${x2} ${y2}`,
           `Q ${x2 + j(amp * 1.4)} ${(y2 + y3) / 2} ${x3} ${y3}`,
           `Q ${(x3 + x4) / 2} ${y3 + j(amp * 1.4)} ${x4} ${y4}`,
           `Q ${x4 + j(amp * 1.4)} ${(y4 + y1) / 2} ${x1} ${y1}`,
         ].join(' ');
       };
       return { primary: pass(0.9), secondary: pass(1.35) };
     }
     ```

---

## 2. Self-Contained HTML Presentation Decks (`16:9` Fixed Stage — Zero Dependencies)

Build browser presentations as a **single self-contained `.html` file** (inline CSS + inline JS, zero build tools, zero npm runtime) obeying every `anti-ui-slop` v6.2.0 craft standard.

### Non-Negotiable `16:9` Stage & Craft Architecture
1. **Fixed `1920×1080` Canvas Uniformly Scaled:** Author every slide inside a locked `1920×1080` (`16:9`) stage that scales uniformly (`transform: scale(...)`) to fit any viewport (desktop, projector, tablet, phone) with clean letterboxing/pillarboxing — **never reflow slide composition into a vertical webpage** on smaller screens.
2. **Safe Visibility Switching (Zero `display: none` Clobbering):** Control active slides with `.slide` (`visibility: hidden; opacity: 0; pointer-events: none;`) and `.slide.is-active` (`visibility: visible; opacity: 1; pointer-events: auto;`). Never toggle `display: none`/`display: block`, because layout classes like `.slide-grid { display: grid; }` silently override `display: none` and stack every slide on screen at once.
3. **Density Mode Lock (Split, Never Shrink):**
   - **Speaker-Led (Low Density):** One core thesis per slide, monumental display type, `<= 3` short bullets or one focal visual/diagram, generous negative space.
   - **Reading-First (High Density):** Structured asymmetric grids, comparison tables, embedded editorial SVG diagrams, and crisp takeaways — still zero scrollbars inside slides and zero cramped `< 18px` body text at `1920×1080`. Whenever content approaches overflow, **split into two slides** instead of shrinking typography.
4. **Zero AI Slop & Full `anti-ui-slop` Parity:**
   - Apply the locked **OKLCH 60-30-10** palette (`>= 7:1` primary ink, `>= 4.5:1` muted/CTA), one of the **5 Stylistic Archetypes**, multilingual-safe leading (`1.04–1.10` default; `0.95` only `--lang en`), ergonomic **`11px` WebKit + Firefox `thin`** scrollbar on any overview/presenter chrome, and **zero pill badges/buttons by default** (capsules unlocked strictly via `--allow-pills`).
   - **Zero internal metadata on slides:** Never print template names, *"Option A"*, *"Slide Preview"*, or prompt notes onto slides.
   - **CSS Function Negation Guard:** Never write `-clamp(...)` or `-min(...)` (browsers silently discard it); always write `calc(-1 * clamp(...))`.
5. **Complete Navigation, Accessibility & Reduced Motion:**
   - **Keyboard:** `ArrowRight` / `PageDown` / `Space` (next), `ArrowLeft` / `PageUp` (previous), `Home` / `End`, and visible `:focus-visible` controls.
   - **Touch & Hash Routing:** Horizontal swipe gesture (`>= 48px` threshold) + URL hash sync (`#slide-1`..`#slide-N`) + `aria-live="polite"` slide-change announcer (`"Slide 3 of 12: Architecture"`).
   - **`prefers-reduced-motion: reduce`:** Disable slide entrance translations/staggers immediately; keep instant opacity/visibility state switching with 100% content legible at rest.
6. **Clean `@media print` / PDF Export:**
   - Render every `.slide` sequentially at full `visibility: visible; opacity: 1; position: relative; transform: none; width: 100%; aspect-ratio: 16 / 9; break-after: page;`, hide navigation chrome, and set `@page { size: 1920px 1080px landscape; margin: 0; }` so browser *Print → Save as PDF* produces a crisp deck with zero clipped elements.

### Minimal Production Deck Skeleton (Fixed `16:9`, Hash + Keyboard + Touch + Print + Reduced Motion)

```css
:root {
  --surface-0: #F4F1EC;
  --surface-1: #EAE5DC;
  --ink: #121211;
  --muted: #575550;
  --border: #CFC9BE;
  --accent: #1B3B2F;
  --accent-ink: #F4F1EC;
  --scroll-track: #EAE5DC;
  --scroll-thumb: #726C63;
  --scroll-thumb-hover: #121211;
  --display-leading: 1.06;
}
@supports not selector(::-webkit-scrollbar) {
  :root { scrollbar-width: thin; scrollbar-color: var(--scroll-thumb) var(--scroll-track); }
}
::-webkit-scrollbar { width: 11px; height: 11px; }
::-webkit-scrollbar-track { background: var(--scroll-track); }
::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border: 2px solid var(--scroll-track); }
::-webkit-scrollbar-thumb:hover { background: var(--scroll-thumb-hover); }

.deck-viewport {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: #0D0E0D;
  overflow: hidden;
}
.deck-stage {
  position: relative;
  width: 1920px;
  height: 1080px;
  transform-origin: center center;
  background: var(--surface-0);
  color: var(--ink);
  overflow: hidden;
}
.slide {
  position: absolute;
  inset: 0;
  padding: 96px 112px;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.slide.is-active {
  visibility: visible;
  opacity: 1;
  pointer-events: auto;
}
@media (prefers-reduced-motion: reduce) {
  .slide, .slide * { transition: none !important; animation: none !important; }
}
@media print {
  @page { size: 1920px 1080px landscape; margin: 0; }
  .deck-viewport { position: static; display: block; background: none; overflow: visible; }
  .deck-stage { width: 1920px; height: auto; transform: none !important; overflow: visible; }
  .slide { position: relative; height: 1080px; visibility: visible; opacity: 1; pointer-events: auto; break-after: page; }
  .deck-chrome { display: none !important; }
}
```

```js
(() => {
  const stage = document.querySelector('.deck-stage');
  const slides = [...document.querySelectorAll('.slide')];
  const announcer = document.getElementById('deck-announcer');
  let index = 0;

  const fitStage = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${scale})`;
  };

  const go = (next, pushHash = true) => {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
      s.inert = !active;
    });
    if (pushHash) history.replaceState(null, '', `#slide-${index + 1}`);
    if (announcer) {
      const heading = slides[index].querySelector('h1, h2')?.textContent?.trim() || '';
      announcer.textContent = `Slide ${index + 1} of ${slides.length}${heading ? `: ${heading}` : ''}`;
    }
  };

  const syncFromHash = () => {
    const m = location.hash.match(/^#slide-(\d+)$/i);
    go(m ? Number(m[1]) - 1 : 0, false);
  };

  window.addEventListener('resize', fitStage);
  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' && e.target?.closest?.('button, a, input, textarea')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(index + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); }
  });

  let touchStartX = null;
  stage.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0]?.clientX ?? null; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    touchStartX = null;
    if (dx <= -48) go(index + 1);
    else if (dx >= 48) go(index - 1);
  }, { passive: true });

  fitStage();
  syncFromHash();
})();
```
