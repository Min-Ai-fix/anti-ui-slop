---
name: ui-diagrams-slides
description: >-
  Editorial vector SVG diagrams, Hand-Drawn Sketch diagrams (`--style
  hand-drawn` / `.excalidraw`), and self-contained 16:9 HTML presentation
  deck skill (v8.0.0-open-source). Activate for architecture diagrams,
  data-flow and sequence schematics, exploded 2:1 axonometric teardowns,
  "diagramma a mano" / "hand-drawn diagram" / "sketch architecture" /
  "whiteboard diagram", or 16:9 HTML slide decks. Enforces <= 9 nodes,
  native SVG a11y (`role="img"`, `<title>`, `<desc>`), and locked 1920x1080
  stages with `s.inert = !active` and Space-key guards.
license: Apache-2.0
metadata:
  version: "8.0.0-open-source"
  suite: "anti-ui-slop Modular Zero-Shortcut Suite"
  tags: "svg-diagrams, hand-drawn-diagram, excalidraw, sketch-architecture, whiteboard-diagram, axonometric, html-slides, 16-9-deck, a11y-svg, print-pdf"
---

# UI Diagrams & Slides v8.0.0 — Editorial SVG, Hand-Drawn Sketches & 16:9 Decks

Author razor-sharp **HTML + inline `<svg>` diagrams** (never raster AI diagrams or tangled default Mermaid) across **3 explicit visual modes**, plus **single-file `16:9` HTML presentations** obeying full OKLCH contrast, accessibility, and print fidelity.

### Portable `<ANTI_UI_SLOP_DIR>` & `<SHARED_SCRIPTS>` Resolution
Resolve `<ANTI_UI_SLOP_DIR>` in priority order (zero hardcoded absolute paths):
1. `../anti-ui-slop` *(sibling install under `skills/`)*
2. `../..` *(standalone Git repository layout)*
3. `<SKILLS_ROOT>/anti-ui-slop` *(or `./.agent/skills/anti-ui-slop`, `./.gemini/skills/anti-ui-slop`, `~/.gemini/config/skills/anti-ui-slop`)*
Set `<SHARED_SCRIPTS>` = `<ANTI_UI_SLOP_DIR>/scripts` and load **`<ANTI_UI_SLOP_DIR>/references/editorial-diagrams-and-slides.md`** for full CSS/JS/SVG/Excalidraw skeletons.

---

## 1. Three Diagram Modes (`<= 9` Nodes, `<= 12` Connectors, Native SVG A11y)
If a table or short paragraph communicates faster, skip the diagram. Above `9` nodes, split into Overview + Detail.

1. **Mode A — Editorial Orthogonal *(Default)*:** Strict `4px` structural grid, matte OKLCH `--surface-*` fills, `1px` hairlines (`--border`/`--ink`), `rx="0"`–`"6"`, **zero blurred drop shadows**, orthogonal routing drawn **before** node boxes, horizontal labels on opaque `fill="var(--surface-0)"` masking `<rect>`s, `<= 2` `--accent` focal nodes.
2. **Mode B — Exploded `2:1` Axonometric:** Exact `2:1` ratio (`dx = 2 * dy`) on the `4px` grid with 3 calibrated OKLCH surface faces and horizontal leader callouts ending in `2px` ticks.
3. **Mode C — Hand-Drawn Sketch (`--style hand-drawn`)** *(Auto-trigger on "diagramma a mano", "hand-drawn diagram", "sketch architecture", "whiteboard diagram")*:
   - **Organic Double-Pass Vector Strokes:** Two deterministic seeded cubic-Bézier `<path>` passes per solid shape/line (primary `1.8px` + secondary `1.25px` at `opacity="0.72"`, `roughness: 1` subtle jitter, `stroke-linecap="round"`, anchored corners; single-pass `+0.5px` on dashed lines so dashes never smear).
   - **Soft Corners & Hand-Inked Arrowheads:** Gently bowed non-rigid corners and two-stroke asymmetric open-V arrowheads (never rigid `<marker>` triangles).
   - **Contrast & Accent Discipline:** High-contrast OKLCH ink **`>= 7:1`**, max **1 highlighter accent color** (subtle `45°` hachure fill or translucent marker highlight on 1–2 focal nodes).
   - **Optional `.excalidraw` v2 Export:** When editable whiteboard output is useful or requested, also write a valid `.excalidraw` JSON v2 scene (`type: "excalidraw"`, `version: 2`, `roughness: 1`, `fillStyle: "hachure"`, `endArrowhead: "arrow"`).

### Mandatory Native SVG Accessibility (`svg-diagram-a11y`)
Every `>= 200px` `<svg>` (orthogonal, axonometric, or hand-drawn) MUST declare `role="img"`, `aria-labelledby`, first-child `<title>`, and `<desc>` inside a local `overflow-x: auto` `<figure>` (`0px` root mobile overflow at `360×800`, 100% legible without JS):
```html
<figure style="overflow-x: auto; border: 1px solid var(--border); background: var(--surface-0); padding: 16px;">
  <svg role="img" aria-labelledby="diag-title diag-desc" viewBox="0 0 880 420" style="display: block; width: 100%; min-width: 720px; height: auto;">
    <title id="diag-title">System Pipeline</title>
    <desc id="diag-desc">Concise plain-language summary of nodes and flow direction.</desc>
  </svg>
</figure>
```

---

## 2. Self-Contained `16:9` HTML Presentation Decks
1. **Fixed `1920×1080` Stage:** Single `.html` file (`transform: scale(...)`, zero vertical webpage reflow); switch slides via `.slide.is-active` (`visibility`/`opacity`/`pointer-events`, never `display: none`) + **`s.inert = !active`** + `aria-hidden`.
2. **Keyboard Guard, Touch, Hash & Print:** Guard `Space` on interactive controls (`if (e.key === ' ' && e.target?.closest?.('button, a, input, textarea')) return;`); support arrows/`PageUp`/`PageDown`/`Home`/`End`, swipe `>= 48px`, `#slide-N`, `aria-live="polite"`, `prefers-reduced-motion: reduce`, and `@media print` (`1920px 1080px landscape`).
3. **Split, Never Shrink:** Keep body `>= 18px` at `1920×1080`, zero inner slide scrollbars, zero internal metadata on slides, `11px` WebKit + Firefox `thin` scrollbar on presenter chrome, and `calc(-1 * clamp(...))`.

---

## 3. Verification Gate
```sh
node "<SHARED_SCRIPTS>/count-finish.mjs" --require-scrollbar <file.html>
```
Confirm via Playwright + `read_file`: `0` `count-finish.mjs` errors, `0` `svg-diagram-a11y` / `rigid-100vh` / `ai-digital-footprint` issues, `0` `<rect>`/`<text>` overlaps (`> 2px`), `0px` root overflow at `360×800`, and crisp `@media print` layout.
