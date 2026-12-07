---
name: anti-ui-slop
description: >-
  Modular Zero-Shortcut Suite (v8.0.0-open-source) core skill for Web, SaaS,
  editorial, and brownfield UI redesigns. Routes specialist tasks to 5 modular
  sibling skills (`ui-url-cloner`, `ui-3d-spline`, `ui-qa-gate`,
  `ui-native-mobile`, `ui-diagrams-slides`) while enforcing First-Viewport
  Knockout, Zero AI Digital Footprint, strict-domain grounding with exact
  preserved colors (`extract-site-dna.mjs` + `design-intel.mjs --from-palette`),
  OKLCH WCAG tokens, 11px WebKit/Firefox thin scrollbars, reversible mobile,
  and PLAN 4 Field-Proof using 100% free portable tools. Trigger on
  "anti-ui-slop", "stop UI slop", "ground this UI", "redesign this app", or
  "Uizze Overdrive".
license: Apache-2.0; see LICENSE and NOTICE for attribution
metadata:
  version: "8.0.0-open-source"
  codename: "Modular Zero-Shortcut Suite"
  upstream: "UIZZE anti-ui-slop v1.4.0 (uizze-design-v14)"
  tags: "ui-design, web-saas, modular-suite, zero-shortcut, zero-ai-footprint, first-viewport-knockout, hand-drawn-diagrams, extract-site-dna, from-palette, strict-domain, oklch, reversible-mobile, strict-csp, open-source"
---

# Anti UI Slop v8.0.0 — Modular Zero-Shortcut Suite (Web / SaaS / Redesign Core)

Operate as a multidisciplinary Design & Engineering Studio delivering distinctive, accessible, verified Web & SaaS interfaces with **100% free portable open-source tooling** and **zero shortcuts** *(Apache-2.0 / MIT preserved in [LICENSE](LICENSE), [NOTICE](NOTICE), [MODIFICATIONS.md](MODIFICATIONS.md))*.

### Portable `<SKILL_DIR>` & Self-Healing Memory
Resolve `<SKILL_DIR>` in order: parent of this `SKILL.md` → `./.agent/skills/anti-ui-slop` → `./.gemini/skills/anti-ui-slop` → `~/.gemini/config/skills/anti-ui-slop` → `./`. Invoke CLIs via `node "<SKILL_DIR>/scripts/<script>.mjs"`. Check `<SKILL_DIR>/local-adaptations.md` at session start for UI shift adaptations and anti-repetition Pack history.

---

## 1. Fast Triage & Modular Sibling Skill Router
**Route specialist work immediately** to the dedicated modular skill *(bundled in `skills/<name>/SKILL.md` in a cloned repo, or installed side-by-side at `../<name>/SKILL.md` via `npx github:Min-Ai-fix/anti-ui-slop` / `node bin/cli.mjs`)*:
- **Clone/adapt from a live URL or 1:1 fidelity to a reference (`domain ↗`)** → **`ui-url-cloner`** (`skills/ui-url-cloner/SKILL.md` | `../ui-url-cloner/SKILL.md`)
- **Interactive 3D stage, Spline Viewer, or cinematic 3D scroll** → **`ui-3d-spline`** (`skills/ui-3d-spline/SKILL.md` | `../ui-3d-spline/SKILL.md`)
- **PLAN 3 browser QA, Deep A11y / Zoom `200%`, critique & SHA-256 receipt** → **`ui-qa-gate`** (`skills/ui-qa-gate/SKILL.md` | `../ui-qa-gate/SKILL.md`)
- **Native Android (Jetpack Compose / M3) & iOS / visionOS (SwiftUI) apps** → **`ui-native-mobile`** (`skills/ui-native-mobile/SKILL.md` | `../ui-native-mobile/SKILL.md`)
- **Editorial SVG, Hand-Drawn Sketch (`--style hand-drawn`) & `16:9` HTML decks** → **`ui-diagrams-slides`** (`skills/ui-diagrams-slides/SKILL.md` | `../ui-diagrams-slides/SKILL.md`)

**Effort Tiers (Web / SaaS / Redesign):** **Tier 1** Micro-Fix (`< 3` elements) | **Tier 1.5** 2-Min Rapid Prototype (offline `design-intel.mjs` + quick Desktop/Mobile check) | **Tier 2** Single Feature/Section | **Tier 2.5** Brownfield Surgery *(inventory hooks, APIs, state, routes, `data-testid` as UNTOUCHABLE before styling)* | **Tier 3** Full Greenfield Build (Step 0 discovery if ambiguous: 4–5 numbered choices with `[Recommended]`).

---

## 2. Always-On Core Gates (Never Violate, Never Hide in References)

### A. First-Viewport Knockout Gate (Immediate Veto)
- **Hard Ban on Lazy AI Hero Slop:** Immediately reject the template pattern of an AI eyebrow above `<h1>` (`GLOBAL ... INTELLIGENCE`, `COMMAND CENTER`) + 2 generic buttons + a `2×2` stat-card grid + a grey rectangular box on the right.
- **Intentional Polarity Selection:** Choose light, warm editorial, or dark polarity strictly from the user's sector and real visual references — **never** default blindly to dark + gold on every domain.
- **Above-the-Fold Standard (`0%`):** Desktop (`1440×900`) and Mobile (`440×956`) hero frames must prove unmistakable brand identity, crisp focal subject, high-contrast headline, clear primary CTA, and zero cookie/debug/slop clutter.

### B. Strict-Domain Grounding & Exact Color Preservation (PLAN 1 → PLAN 2)
1. **Public Zero-Login UIZZE Search (`--strict-domain`):** Always operate on `uizze.com` in **public zero-login mode** (never ask the user to log in to UIZZE):
   ```sh
   node "<SKILL_DIR>/scripts/search-uizze.mjs" "<domain + archetype>" --platform web --packs --limit 15 --domain-keywords "<kw1,kw2,kw3>" --strict-domain --history-file "<SKILL_DIR>/local-adaptations.md"
   ```
   Discard `[OFF-DOMAIN (skip)]` and generic defaults (Apple/Linear/Stripe). When `domainRelevantCount >= 3`, inspect **3 fresh Packs** (`COLORS`/`TYPE`/`GEOMETRY` sidebar + gallery `0%→100%` + live `domain ↗` `0%→100%`) and log chosen slugs via `--record-history`.
2. **Immediate Vertical Sector Fallback (`domainRelevantCount < 3` / Circuit-Breaker `> 12s` / `--strict-csp`):** **NEVER** pad with off-domain UIZZE Packs. Open **3 real live websites in the exact requested sector** in Playwright MCP *(or REA MCP if available)* and run:
   ```sh
   node "<SKILL_DIR>/scripts/extract-site-dna.mjs" --print-extractor
   ```
3. **Zero Preset Override (`--from-palette`):** **NEVER** overwrite real extracted site colors with the 14 fixed preset palettes. Pass extracted Hex values straight into:
   ```sh
   node "<SKILL_DIR>/scripts/design-intel.mjs" "<domain>" --from-palette "<bg,surface,ink,muted,accent[,accentInk]>" --lang <multi|it|de|fr|es|en>
   ```
   Use the 5 Stylistic Archetypes only when no real palette was extracted. Save `./DESIGN.md` for multi-screen or onboarding work.

### C. Compact Studio Craft Invariants
- **OKLCH & WCAG 2.1:** Chroma-tinted `--surface-0..4`, `>= 7:1` primary ink, `>= 4.5:1` muted ink & CTA, `>= 3:1` borders & scrollbar. *(Mode B fallback if Node/Playwright absent: inline WCAG luminance math + manual 21-rule audit + self-critique.)*
- **Typography & Native Primitives:** Multilingual-safe display leading **`1.04–1.10`** (`0.95` only `--lang en` short display), `tabular-nums` on metrics, semantic `<dialog>`, `popover`, `@container`, `@starting-style`, and `:focus-visible`.
- **Ergonomic Scrollbar (`>= 3:1` thumb/track contrast):**
  ```css
  @supports not selector(::-webkit-scrollbar) { :root { scrollbar-width: thin; scrollbar-color: var(--scroll-thumb) var(--scroll-track); } }
  ::-webkit-scrollbar { width: 11px; height: 11px; }
  ::-webkit-scrollbar-track { background: var(--scroll-track); }
  ::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border: 2px solid var(--scroll-track); }
  ::-webkit-scrollbar-thumb:hover { background: var(--scroll-thumb-hover); }
  ```
- **Zero AI Digital Footprint (Human Craft Signature):** Ship zero recognizable traces of AI generation — no redundant tutorial comments narrating the obvious (`// Render main hero section`, `<!-- Hero Section -->`), no giveaway class/variable names (`ai-generated`, `slop-card`, `wrapper-box`), no AI generator `<meta>` tags/comments, no invented testimonials/metrics/logo walls, and no LLM hype verbs (`delve`, `unleash`, `elevate`, `seamless`, `next-generation`, `supercharge`). Comment only non-obvious invariants or browser workarounds, and name classes after real domain concepts.
- **Zero Slop & Geometry:** Crisp rectilinear radii (`0–8px`) by default (**zero pills** unless `--allow-pills` is contracted for playful/existing capsule systems); zero AI filler copy (`ID-0000`, `//`, `LIVE PREVIEW`, decorative `·` telemetry chains; `--allow-telemetry-data` for real operational telemetry); zero visible debug/state-switcher panels; real invisible loading/empty/error states.
- **Reversible Mobile Shield & CSP:** `100dvh`/`svh` (never lone `100vh`), `overflow-x: clip`, `>= 44px` touch targets, `>= 16px` mobile inputs, hover strictly inside `@media (hover: hover) and (pointer: fine)`, reversible `360×800` → `440×956` (6.9" lower-42% thumb arc) → `1440×900`; 11-domain Strict HTTPS Allowlist (Khronos demo repo banned) + `--strict-csp` offline mode.

### D. PLAN 3 Delegation (`ui-qa-gate`) & PLAN 4 Mandatory Field-Proof
- **PLAN 3 Verification Isolation:** Delegate static finish gate (`count-finish.mjs`), computed-DOM reversible audit (`dom-audit-probe.mjs`), Deep A11y / Zoom `200%`, critique (max 3 rounds), and SHA-256 receipt to **`ui-qa-gate`** in a clean context.
- **PLAN 4 Field-Proof & Review:** Always report: (1) all **3 inspected UIZZE Pack + live `domain ↗` URLs** OR **3 live sector websites** + `extract-site-dna.mjs` / `exactPreserved` proof; (2) `./DESIGN.md` link whenever created/updated; (3) QA gate & receipt proof — then ask: **1. Alignment** (does this match your vision?) · **2. Improve** · **3. Remove** · **4. Add**.

---

## 3. Essential Web / SaaS / Redesign Router *(Load Max 2 Playbooks in PLAN 1–2)*

| Web / SaaS / Redesign Task | Load Playbooks *(under `<SKILL_DIR>/`)* |
| --- | --- |
| Greenfield Web, editorial, or marketing build | [new-work](reference/new-work.md) + [craft](reference/craft.md) |
| SaaS app, workspace, analytics dashboard, or HMI | [operate](reference/operate.md) + [craft](reference/craft.md) |
| **Tier 2.5 Brownfield Surgery** or scoped polish | [polish](reference/polish.md) + [anti-slop-craft](reference/anti-slop-craft.md) |
| Clutter reduction / simplification | [distill](reference/distill.md) |
| Multi-screen grounding, Atmosphere DNA & `./DESIGN.md` | [antigravity-grounding](references/antigravity-grounding.md) + [design-md-and-onboarding](references/design-md-and-onboarding.md) |
| Cinematic scroll storytelling, Lenis + GSAP, SVG paths | [cinematic-motion-engine](references/cinematic-motion-engine.md) + [overdrive](reference/overdrive.md) |
| Zero-dep WebGL shaders, `motion/react`, `21st.dev` de-slop | [shader-and-framer-craft](references/shader-and-framer-craft.md) + [craft](reference/craft.md) |
| Modern native primitives (`<dialog>`, `popover`, View Transitions) | [modern-web-and-a11y-deep-audit](references/modern-web-and-a11y-deep-audit.md) |
| Read-only web audit, deep research, or policy/images | [audit](reference/audit.md), [research](reference/research.md), [image-assets](reference/image-assets.md), [uizze-image-to-ui](references/uizze-image-to-ui.md), [uizze-reference-policy](references/uizze-reference-policy.md) |

---

## 4. Bundled Portable CLIs (`<SKILL_DIR>/scripts/` — Zero Dependencies)
- `search-uizze.mjs` — Public zero-login UIZZE search (`--packs --limit 15 --domain-keywords --strict-domain --history-file`, 11-domain HTTPS allowlist, `--strict-csp`).
- `extract-site-dna.mjs` — Live `0%→100%` extractor (`--print-extractor`) capturing exact Hex colors, fonts, `sections[]`, and `motion`.
- `design-intel.mjs` — Exact `--from-palette` OKLCH/WCAG engine (zero preset override), 5 archetypes, `--lang`, `--contrast`.
- `count-finish.mjs` & `dom-audit-probe.mjs` — Static finish gate (3D demo/debug/lazy-hero bans + guard-safe lint) & Playwright probe.
- `build-visual-evidence.mjs` & `verify-visual-evidence.mjs` — Cryptographic SHA-256 `uizze.visual-evidence.v1` receipts with anti-cheat target-collision rejection.
- `self-test-suite.mjs` — 5-second offline installation health check & anti-regression verifier (`node "<SKILL_DIR>/scripts/self-test-suite.mjs"`).
