# Modern Native Web Platform Primitives & Deep Accessibility / Zoom `200%` Audit (v6.2.0)

> **Phase-Scoped Progressive Disclosure:** Load Section 1 during **PLAN 2** when authoring modern web components (modals, menus, popovers, adaptive cards, transitions) without bloated JS wrappers; load Section 2 inside the clean-context **PLAN 3 Verification/Critique Subagent (`invoke_subagent`)** alongside `scripts/dom-audit-probe.mjs` (`a11yTreeSummary`).

---

## 1. Modern Native Web Platform Primitives (Zero Heavy JS Wrappers, Zero `z-index` Hacks)

Prefer native browser primitives over custom portal/focus-trap/z-index libraries whenever Baseline browser support covers the project target. Every primitive below stays aligned with OKLCH 60-30-10 tokens (`--surface-0..4`), `>= 7:1` primary ink, `11px` WebKit + Firefox `thin` ergonomic scrollbars, multilingual-safe leading (`1.04–1.10`), and brand-adaptive geometry (`--allow-pills` only when contracted).

| UI Need | Native Web Primitive | Replaces (Legacy Anti-Pattern) | Key Rules & Guards |
| --- | --- | --- | --- |
| **Modal dialog** | `<dialog>` + `dialog.showModal()` + `::backdrop` | Custom `<div class="fixed inset-0 z-[9999]">` + manual `inert` + manual `Escape` listener | Native **Top Layer** stacks above all `z-index` layers automatically (**zero `z-index` on `<dialog>`**, checked by `count-finish.mjs` `toplayer-zindex-hack`). Auto-makes background `inert`, handles `Escape`, and returns focus to trigger on `close()`. Call `showModal()` via ref in React/Vue (SSR-safe). |
| **Non-modal menu, tooltip, dropdown** | **Popover API**: `popover="auto"` / `popover="manual"` + `popovertarget="id"` + `:popover-open` | Custom click-outside document listeners + React portals + `z-index: 999` wars | Renders natively in the **Top Layer** with light-dismiss (`popover="auto"`) and `Escape` close. Pair with `aria-expanded` or native `popovertarget` semantics; never slap `z-index` directly on `[popover]`. |
| **Discrete entry/exit animations** | `@starting-style` + `transition-behavior: allow-discrete` | `setTimeout` mount hacks or heavy animation libraries just to fade a `<dialog>`/`[popover]` | Keep `@starting-style` rules top-level (unscoped). Wrap movement/scale inside `@media (prefers-reduced-motion: no-preference)`; keep instant visibility fallback when unsupported or under reduced motion. |
| **Component-level responsiveness** | **Container Queries** (`container-type: inline-size` + `@container (min-width: 410px)`) | Brittle `@media` breakpoint cliffs or JS `ResizeObserver` class toggles | Drives the **Reversible Multi-Phone Shield** seamlessly from `360px` → `440px` (6.9") → Desktop regardless of whether a component sits in a full page, sidebar, or split pane. |
| **State / route continuity** | **View Transitions API** (`document.startViewTransition(...)`) | Abrupt DOM swaps or complex FLIP measurement libraries | Feature-detect `if (document.startViewTransition && !prefersReduced)` with direct instant DOM update fallback; assign unique `view-transition-name` per active element (`useId()` in React) so transitions never collide. |
| **Parent/sibling state styling** | **CSS `:has()`** (e.g., `.field:has(:invalid:user-invalid)`, `.card:has(input:checked)`) | Extra JS state mirrors and wrapper classes solely for visual styling | Keeps DOM lean and declarative; avoid overly broad `:has(*)` selectors on `document` root to protect style-recalc performance. |
| **Sticky header focus safety** | `html { scroll-padding-top: var(--header-height); }` | Keyboard `Tab` focus scrolling behind a fixed/sticky navbar (WCAG 2.4.11 failure) | Guarantees focused elements stay 100% visible above/below sticky chrome during keyboard traversal. |

### Reference Native `<dialog>` + Popover + `@starting-style` Pattern (Forced-Colors Safe)

```css
/* Top-level @starting-style (never nest inside scoped component hashes) */
dialog[open],
[popover]:popover-open {
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    overlay 180ms allow-discrete,
    display 180ms allow-discrete;
}

@starting-style {
  dialog[open],
  [popover]:popover-open {
    opacity: 0;
    transform: translateY(6px);
  }
}

dialog::backdrop {
  background: color-mix(in oklch, var(--ink) 45%, transparent);
}

/* Forced-Colors & High-Contrast safe focus ring (never bare outline: none + box-shadow) */
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (forced-colors: active) {
  :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
  dialog, [popover] {
    border: 2px solid CanvasText;
  }
}

@media (prefers-reduced-motion: reduce) {
  dialog[open], [popover]:popover-open { transition: none; transform: none; }
}
```

> **Viewport Height Rule (`rigid-100vh`):** Never lock layouts to rigid `100vh` / `h-screen` / `min-h-screen` alone (mobile browser address bars clip primary actions). Always use `100dvh` / `100svh` (or pair `100vh` fallback with `100dvh` in the same file).

---

## 2. Deep Accessibility Tree & Zoom `200%` Audit Protocol (PLAN 3 Subagent)

Execute this protocol inside the clean-context **PLAN 3 Verification/Critique Subagent (`invoke_subagent`)** alongside `scripts/dom-audit-probe.mjs` (`--print-dom-probe` / `runComputedDomAudit`). Never judge accessibility solely from a static screenshot or DOM presence — perform **two real walks** (Keyboard-Only + Accessibility Tree) plus the **Zoom `200%` Reflow Gate**.

### Step 1 — Automated Probe Baseline (`scripts/dom-audit-probe.mjs`)
Run `runComputedDomAudit()` via Playwright MCP `browser_evaluate` and inspect **`a11yTreeSummary`** as blocking criteria:
- **`a11yTreeSummary.unlabeledIconButtons.length === 0`:** Every visible `<button>`, `<a href>`, and `[role="button"]` must expose a non-empty accessible name (visible text, `aria-label`, valid `aria-labelledby`, `title`, `<img alt="...">`, or non-hidden `<svg><title>`).
- **`a11yTreeSummary.headingSkips.length === 0`:** Heading outline must not skip downward levels (e.g., `H1 -> H3`, `H2 -> H4`).
- **`a11yTreeSummary.activeTopLayerCount`:** Verify open native `<dialog[open]>` / `[popover]:popover-open` count matches the exercised modal/popover state (and drops back to `0` after `Escape` dismissal).
- **`a11yTreeSummary.hasForcedColorsSafeFocus === true`:** Focus indicators must preserve a real CSS `outline` (or `outline: 2px solid transparent` + `@media (forced-colors: active)` rule) — **never** `outline: none` paired only with `box-shadow`, which vanishes completely in Windows High Contrast Mode.

### Step 2 — Real Accessibility Tree Walk (`browser_snapshot`)
Call Playwright MCP `browser_snapshot` and verify what assistive technologies actually see:
1. **Landmarks & Document Outline:** Exactly one primary `<main>`, meaningful `<header>`/`<nav>`/`<footer>` landmarks, logical heading hierarchy, and visual reading order matching DOM order (catch CSS `order` / `position: absolute` reordering mismatches).
2. **Native Semantics First:** Real `<button>` for actions, real `<a href>` for navigation (supporting Ctrl/Cmd/middle-click), `<label for>` bound to every input (placeholders are never labels), zero `aria-hidden="true"` on ancestors of focusable controls.
3. **Forms & Live Regions:**
   - Validate on submit/blur — **never** disable the submit button solely as a validation proxy;
   - Mark invalid fields `aria-invalid="true"` + `aria-describedby` pointing to the inline error text, and move focus to the first invalid field;
   - Keep `role="status"` / `aria-live="polite"` containers mounted in the DOM *before* updating their text (dynamically mounting a live region with text inside often fails to announce); reserve `role="alert"` strictly for urgent untied errors.
4. **Media & SVG Diagrams:** Decorative images carry `alt=""`, decorative icons carry `aria-hidden="true"`, informative diagrams (`>= 200px` `<svg>`) carry `role="img"`, `<title>`, and `<desc>` (checked statically by `count-finish.mjs` `svg-diagram-a11y`).

### Step 3 — Keyboard-Only Walk (`browser_press_key`)
Drive the primary flow **without a mouse**:
1. Press `"Tab"` from document top: confirm a **"Skip to content"** link appears first when repeated navigation precedes `<main>`, focus order matches visual order, **zero positive `tabindex`** exists (`tabindex` is only `0` or `-1`), and the active focus ring is **never hidden behind a sticky header/footer** (WCAG 2.4.11).
2. Open every modal (`<dialog>`), popover (`[popover]`), or 3D stage (`Inspect 3D`): verify focus moves inside, `Tab` / `Shift+Tab` stays contained inside modals/3D inspect mode, `Escape` closes cleanly, and focus returns directly to the triggering button.
3. Confirm every drag/pointer-only interaction has a single-pointer / keyboard alternative (WCAG 2.5.7) and any animation lasting `> 5s` exposes a pause control (WCAG 2.2.2).

### Step 4 — Forced-Colors Mode (`forced-colors: active`) Emulation Check
In Playwright MCP, emulate forced colors (`browser_emulate_media({ forcedColors: "active" })` or CSS forced-colors check) and confirm:
- Focus outlines, button boundaries, input borders, and `<dialog>`/`[popover]` edges remain unmistakable;
- Purely decorative WebGL shader `<canvas>` backdrops disable cleanly (`@media (forced-colors: active), (prefers-contrast: more)`).
- Restore normal media emulation immediately after checking.

### Step 5 — Browser Zoom `200%` & `320px` Reflow Gate (WCAG 1.4.4 & 1.4.10)
Verify that text and layouts survive **`200%` zoom** without clipping, overlapping text, or horizontal scrollbars:
1. Check `<meta name="viewport">`: **forbid** `user-scalable=no` or `maximum-scale=1`.
2. In Playwright (`1280×800` desktop baseline): apply **`200%` zoom** via `browser_resize(640, 400)` (or CSS `document.documentElement.style.fontSize = '200%'` + `browser_resize(1280, 800)` and `320×640` compact reflow check per WCAG 1.4.10), then run `runComputedDomAudit()` (`scripts/dom-audit-probe.mjs`) and capture one visual proof screenshot (`a11y-zoom-200`).
3. **Blocking Assertions at Zoom `200%`:**
   - `horizontalOverflowPx === 0` (except intentionally scrolled data tables / `.diagram-frame` local wrappers);
   - `clippedElements.length === 0` (text containers must use `min-height`, never fixed `height` or rigid `100vh`);
   - `textOverTextOverlaps.length === 0` and `hudTextOverlaps.length === 0`;
   - Primary CTA, navigation, and form submit remain 100% reachable and readable.
4. Record the passing checks in `visual-evidence.json` using the standard v6.2.0 IDs **`a11y-zoom-200`** (`kind: "visual"`) and **`a11y-keyboard-tree`** (`kind: "interaction"`) from [uizze-visual-verification.md](uizze-visual-verification.md).
