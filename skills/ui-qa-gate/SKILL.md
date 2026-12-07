---
name: ui-qa-gate
description: >-
  Isolated PLAN 3 UI verification, accessibility, visual critique, and
  cryptographic receipt skill (v8.0.0-open-source). Activate for QA audits,
  final finish-gate verification, Deep Accessibility Tree & Browser Zoom 200%
  checks, R12/R13 browser probes, independent critique rounds, and SHA-256
  `uizze.visual-evidence.v1` receipts. Run inside a clean verification context
  so authoring playbooks never dilute QA rigor.
license: Apache-2.0
metadata:
  version: "8.0.0-open-source"
  suite: "anti-ui-slop Modular Zero-Shortcut Suite"
  tags: "ui-qa, finish-gate, dom-audit-probe, count-finish, a11y-tree, zoom-200, forced-colors, visual-critique, sha256-receipt, r12, r13"
---

# UI QA Gate v8.0.0 — Clean-Context PLAN 3 Verification, A11y & Critic

Execute every UI finish check inside a **clean, isolated verification context** (`invoke_subagent` preferred — never stack authoring playbooks onto QA playbooks). Assume defects exist until proven absent with real CLI and browser evidence.

### Portable `<ANTI_UI_SLOP_DIR>` & `<SHARED_SCRIPTS>` Resolution
Resolve `<ANTI_UI_SLOP_DIR>` in priority order (zero hardcoded absolute paths):
1. `../anti-ui-slop` *(sibling install under `skills/`)*
2. `../..` *(standalone Git repository layout)*
3. `<SKILLS_ROOT>/anti-ui-slop` *(or `./.agent/skills/anti-ui-slop`, `./.gemini/skills/anti-ui-slop`, `~/.gemini/config/skills/anti-ui-slop`)*
Set `<SHARED_SCRIPTS>` = `<ANTI_UI_SLOP_DIR>/scripts`.

---

## STEP 1 — Mechanical Static Finish Gate (`scripts/count-finish.mjs`)
Run first on every changed file or directory before launching browser checks:
```sh
node "<SHARED_SCRIPTS>/count-finish.mjs" --radius <scale> --require-scrollbar [--allow-pills] [--allow-telemetry-data] [--strict-csp] <changed files or dirs>
```
- **Hard Pass Criteria (`0` errors):** `0` `demo-3d-placeholder-asset` (Khronos demo models), `0` `visible-3d-debug-ui` (`tris`, `PBR Maps`, debug camera buttons), `0` `ai-digital-footprint` (giveaway AI wrappers / LLM hype verbs), `0` `fake-3d-*` (R12), `0` `pill-geometry` (unless `--allow-pills`), `0` `ai-microcopy-filler`, `0` `visible-debug-panel`, `0` `inert-control`, `0` `strict-csp-external`.
- **Inspect & Resolve Warnings:** `ai-obvious-comment`, `rigid-100vh`, `svg-diagram-a11y`, `lazy-ai-hero-slop`, `hud-3d-overlap-risk`, `scrollbar-too-narrow`, `scrollbar-firefox-auto`, `toplayer-zindex-hack`.

---

## STEP 2 — Computed-DOM Reversible Sweep & R12 3D Proof (`scripts/dom-audit-probe.mjs`)
Emit the pure browser probe via:
```sh
node "<SHARED_SCRIPTS>/dom-audit-probe.mjs" --print-dom-probe
```
Run inside Playwright MCP `browser_evaluate` across the full reversible viewport loop:
**`1440×900 → 440×956 (6.9") → 390×844 → 360×800 → 844×390 → 1440×900`**
- Assert `0` `console.error`, `0` `pageerror`, `0` HTTP `>= 400`, `0px` `horizontalOverflowPx`, `0` `brokenImages`, `0` `stuckInvisible` (`opacity: 0`), `0` `blankCanvases` (2D), ergonomic `11px` WebKit + Firefox `thin` scrollbar, `>= 44px` mobile touch targets, and **`0` R13 overlaps** (`hudTextOverlaps.length === 0` & `textOverTextOverlaps.length === 0`).
- **If any 3D stage is present:** Run `verifyReal3dRender(page)` from `scripts/dom-audit-probe.mjs` (`--print-r12-probe`) proving Network Asset Gate (`.glb`/`.splinecode` `status === 200`, `byteLength > 1024`) + Playwright GPU Compositor node screenshot `variance > 0` (never `canvas.toDataURL()`/`gl.readPixels()`), plus wheel pass-through and 3D ARIA focus trap / `ESC` / `aria-live`.

---

## STEP 3 — Deep Accessibility Tree, `forced-colors` & Zoom `200%` / `320px` Reflow
Load `<ANTI_UI_SLOP_DIR>/references/modern-web-and-a11y-deep-audit.md` for full checklists:
1. **Accessibility Tree & Keyboard Navigation:** Inspect Playwright `browser_snapshot` + `a11yTreeSummary` (`0` unlabeled interactive buttons/links/inputs, clean `<main>`/`<nav>`/`<header>` landmarks, logical `h1..h4`, full Tab reachability, visible `:focus-visible`, zero keyboard traps).
2. **`forced-colors: active`:** Emulate `forcedColors: 'active'` and verify borders, focus outlines, icons, and primary actions remain legible.
3. **Browser Zoom `200%` & `320px` Reflow:** Verify `200%` zoom (or `720×450` CSS equivalent + `320×568` narrow reflow) yields `0px` horizontal overflow, zero clipped headings/CTAs, and full control reachability.

---

## STEP 4 — Smart Vision Budget, First-Viewport Knockout, Critique & SHA-256 Receipt
1. **Smart Vision Budget (Max 6–8 Captures/Round):** Capture `0%`, `50%`, `100%` on Desktop (`1440×900`) + Mobile (`440×956` & `360×800`) and visually inspect via `read_file`.
2. **First-Viewport Knockout Gate:** Confirm the `0%` hero frame proves unmistakable brand identity, strong focal visual, high contrast, clear primary CTA, and zero lazy AI template clutter (`GLOBAL ... INTELLIGENCE` eyebrow + 2×2 stat grid).
3. **Independent Critique Round *(max 3 rounds; skip on Tier 1.5)*:** Follow `<ANTI_UI_SLOP_DIR>/references/uizze-critique.md` — name strictly **ONE** highest-impact defect per round, fix cleanly, re-capture, and keep the best candidate.
4. **Cryptographic Visual Evidence Receipt:** Follow `<ANTI_UI_SLOP_DIR>/references/uizze-visual-verification.md` to emit and verify `visual-evidence.json` (including standardized IDs `r12-3d-compositor-node`, `a11y-zoom-200`, `a11y-keyboard-tree` where applicable):
   ```sh
   node "<SHARED_SCRIPTS>/build-visual-evidence.mjs" --out ./artifacts/visual-evidence.json ...
   node "<SHARED_SCRIPTS>/verify-visual-evidence.mjs" ./artifacts/visual-evidence.json
   ```

### Deep Verification Playbooks *(On-Demand)*
- `<ANTI_UI_SLOP_DIR>/references/antigravity-verification.md` (full reversible matrix & R1–R14+ checks)
- `<ANTI_UI_SLOP_DIR>/references/modern-web-and-a11y-deep-audit.md` (Deep A11y Tree, `forced-colors`, Zoom `200%`)
- `<ANTI_UI_SLOP_DIR>/references/uizze-critique.md` & `<ANTI_UI_SLOP_DIR>/references/uizze-visual-verification.md`
