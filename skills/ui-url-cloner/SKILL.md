---
name: ui-url-cloner
description: >-
  High-fidelity 1:1 website cloning and architectural adaptation skill
  (v8.0.0-open-source). Activate whenever the user supplies a real target URL
  to clone/adapt or wants to replicate exact (1) computed colors, (2) section
  structure & responsive grid proportions, and (3) real animation mechanics
  from a live reference site or UIZZE Pack external `domain ↗` link. Enforces
  zero-guess extraction via `scripts/extract-site-dna.mjs`, exact color locking
  via `design-intel.mjs --from-palette`, `./DESIGN.md` section mapping, and
  side-by-side multi-viewport visual verification.
license: Apache-2.0
metadata:
  version: "8.0.0-open-source"
  suite: "anti-ui-slop Modular Zero-Shortcut Suite"
  tags: "url-cloner, 1-to-1-replication, extract-site-dna, from-palette, design-md, multi-viewport, animation-fidelity, playwright-mcp, rea-mcp"
---

# UI URL Cloner v8.0.0 — Exact 1:1 Colors, Structure & Animations

Reproduce a live target URL's **exact computed colors**, **section-by-section geometry**, and **real motion drivers** before swapping in the user's brand, copy, and media. Never approximate from memory or replace extracted colors with static preset palettes.

### Portable `<SHARED_SCRIPTS>` Resolution
Resolve `<SHARED_SCRIPTS>` in priority order (zero hardcoded absolute paths):
1. `../anti-ui-slop/scripts` *(sibling install under `skills/`)*
2. `../../scripts` *(standalone Git repository layout)*
3. `<SKILLS_ROOT>/anti-ui-slop/scripts` *(or `./.agent/skills/anti-ui-slop/scripts`, `./.gemini/skills/anti-ui-slop/scripts`, `~/.gemini/config/skills/anti-ui-slop/scripts`)*

---

## STEP 1 — Zero-Guess Extraction (`scripts/extract-site-dna.mjs`)
1. **Launch & Extract Live DNA (`1440×900` + Wide Check):** Open the target URL in Playwright MCP at Desktop `1440×900` (and verify a wider desktop width such as `1728×900` to observe true `max-width` caps). Emit the pure browser probe via:
   ```sh
   node "<SHARED_SCRIPTS>/extract-site-dna.mjs" --print-extractor
   ```
   Execute it inside `browser_evaluate` *(also using **REA MCP** `inspect_web_page` / `capture_browser_scenario` when available in session)* to extract in a single `0% → 100%` pass:
   - Exact computed `#RRGGBB` values (`bg`, `surface`, `ink`, `muted`, `border`, `accent`, `accentInk`, `fromPaletteArg`) plus all `:root` CSS color custom properties;
   - Actual loaded `document.fonts` families/weights/styles and computed `h1`, `h2`, `body`, `cta`, and `nav` metrics;
   - Complete `sections[]` anatomy (height, background Hex, padding, `display`, `gridTemplateColumns`, `maxWidth`, headings, CTAs, media/canvas/Spline/video flags), skipping fixed `z-index >= 50` cookie/consent banners and reading only visible breakpoint DOM nodes (ignoring hidden Framer/responsive duplicates);
   - Active `motion` signatures (`position: sticky`, CSS animations/transitions, `@keyframes`, `scroll-timeline`, Lenis/GSAP/ScrollTrigger, Spline/WebGL).
2. **Forensic Deep-Scan (REA Auto-Boost):** Whenever `rea` MCP (`inspect_web_page`, `analyze_web_bundle`, `capture_browser_scenario`) or the sibling skill `../reverse-engineer-anything` is available in session, pair it with `scripts/extract-site-dna.mjs` to extract real CSS stylesheets, exact `@keyframes` rules, animation durations/easings, and complex component DOM subtrees. Always treat extracted code strictly as architectural reference (zero copying of copyrighted logos, copy, or assets); if REA is unavailable, proceed seamlessly with `extract-site-dna.mjs` + Playwright MCP.
3. **Classify Real Motion Drivers (Real Input Only):** Scroll with real wheel/pointer/keyboard input *before* clicking controls so pinned scroll chapters are never mistaken for tabs:

   | Motion Driver | Observed Evidence on Target | Required Local Implementation |
   | --- | --- | --- |
   | **Continuous Scroll / Pin** | Sticky track, scroll progress, reverse replay | Scroll-linked progress (`ScrollTrigger` / `useScroll` / CSS scroll-timeline) |
   | **Scroll Reveal** | Entry threshold + settled transform/opacity | `IntersectionObserver` / `viewport={{ once: true }}` / `fastScrollEnd: true` |
   | **Time / Keyframes** | Looping cycle, marquee, ambient video | CSS `@keyframes` or real `<video>` (honoring `prefers-reduced-motion`) |
   | **Hover / Click** | Alternate panel, accordion, dropdown | `@media (hover: hover) and (pointer: fine)` hover + stateful click controls |

4. **Multi-Viewport Section Screenshots:** Capture and visually inspect via `read_file`: Hero (`0%`), each distinct mid-page band, Footer (`100%`), interactive alternate states, and genuine Mobile widths (`390×844` and `440×956` — never treat a scaled desktop screenshot as a mobile reference).

---

## STEP 2 — Exact Color Lock (`--from-palette`) & `./DESIGN.md`
1. **ABSOLUTE BAN ON PRESET OVERRIDE:** Never replace extracted site colors with any of the 14 fixed preset palettes in `design-intel.mjs`.
2. **Lock Exact Palette & OKLCH Ladder:** Feed `colors.fromPaletteArg` directly into:
   ```sh
   node "<SHARED_SCRIPTS>/design-intel.mjs" "<domain>" --from-palette "<bg,surface,ink,muted,accent[,accentInk]>" --lang <multi|it|de|fr|es|en>
   ```
   Preserves `bg`, `surface`, `ink`, and `accent` 100% pixel-identical (`exactPreserved: true` when WCAG passes; if only `muted < 4.5:1` or `scrollThumb < 3:1` fails, only OKLCH lightness is adjusted with exact hue preserved and logged as `originalHex -> adjustedHex`), generating `--surface-0..4` + ergonomic `11px` WebKit / Firefox `thin` scrollbar tokens.
3. **Write `./DESIGN.md` Before Coding:** Lock exact Hex/OKLCH tokens, verified loaded font families & exact weights (verify static vs. variable files so regular body copy never renders over-bold), and a numbered **Section Map (`01`..`N`)**:
   - **Colors:** `bg`, `surface`, `ink`, `muted`, `border`, `accent`, `accentInk`, plus `exactPreserved` flag and any lightness-only adjustment;
   - **Typography:** exact loaded font families, weights, sizes, line-heights, and letter-spacing for `h1`, `h2`, `body`, `cta`, `nav`;
   - **Section Map (`01`..`N`):** index, height (`px`), `display` / `gridTemplateColumns`, `max-width`, background Hex, media/canvas flags, and motion driver;
   - **Brand-Swap Rules:** what changes (copy, brand logo, user media, live data) vs. what stays locked 1:1 (layout geometry, color tokens, motion mechanics).

---

## STEP 3 — Section-by-Section 1:1 Reconstruction (Structure + Colors + Animations)
1. **Preserve Architecture & Polarity:** Rebuild **every mapped section (`01`..`N`)** in exact sequence, matching grid proportions, light/dark chapter polarity, spacing rhythm, font metrics, and responsive transitions (`100dvh`/`svh`, `overflow-x: clip`, `>= 44px` mobile targets, `0px` horizontal bleed across `360px`–`440px`–`1440px`).
2. **Reproduce Real Motion Mechanics:** Match measured durations, easings, pin distances, and reverse-scroll behavior faithfully. **Never** fake a scroll-driven animation with a static tab, click carousel, or frozen still.
3. **Brand Swap Only (Zero Slop):** Replace **only** copy, brand identity, photography/media, and domain data with the user's project:
   - Zero copying third-party logos, trademarks, or copyrighted photography;
   - Zero uncontracted pill shapes absent in the target;
   - Zero AI filler copy (`ID-0000`, `//`, `LIVE PREVIEW`), zero AI digital footprint (obvious narration comments, giveaway class wrappers, LLM hype verbs), and zero visible debug/state-switcher toolbars.

---

## STEP 4 — Side-by-Side Visual Verification & Delivery
1. **Same-State Side-by-Side Comparison:** Open the local build at the **exact same viewports (`1440×900`, `390×844`/`440×956`), scroll stops, and interaction states** as the source screenshots. Let fonts and reveals settle, inspect initial/active/settled and reverse-scroll states, and visually compare source vs. local captures via `read_file`.
2. **Repair Priority Order:** Fix highest-impact visual drift first: (1) missing sections & layout geometry → (2) typography & line wrapping → (3) exact color & media crop fidelity → (4) spacing & motion timing.
3. **Run `ui-qa-gate` Verification:**
   ```sh
   node "<SHARED_SCRIPTS>/count-finish.mjs" --require-scrollbar [--allow-pills] <changed files or dirs>
   node "<SHARED_SCRIPTS>/dom-audit-probe.mjs" --print-dom-probe
   ```
   *(Pass `--allow-pills` only when replicating a target site that genuinely uses pill controls.)* Confirm `0` `count-finish.mjs` errors, `0px` horizontal overflow, `0` stuck `opacity: 0`, `0` broken media, `0` R13 text/HUD overlaps, and `0` console/page errors.
4. **Deliver Concise Proof:** Report source URL, `./DESIGN.md` path, `exactPreserved` color proof (plus any lightness-only delta), Desktop + Mobile side-by-side comparison notes, checks executed, and any intentional brand adaptations.
