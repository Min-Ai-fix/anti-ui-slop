# Critique Round: One Highest-Impact Finding, From an Independent Context (v6.2.0)

> **Phase-Scoped Verification Isolation:** Never stack this file and `references/antigravity-verification.md` onto PLAN 1–2 authoring playbooks in the main authoring context. Dispatch them exclusively inside the clean-context **PLAN 3 Verification/Critique Subagent (`invoke_subagent`)**.

Use this in **PLAN 3** for Tier 2, Tier 2.5, Tier 3, and Tier 3+ builds (skipped for **Tier 1.5 Rapid Prototypes**). The critic runs in a **fresh subagent** (`invoke_subagent`) that **did not author the code**, avoiding self-grading bias.

Give the critic:
- The Design Contract (audience, primary task, Stylistic Archetype [*Architectural Editorial* flat/`1px` hairlines vs. *Tactile Elevation & Depth* vs. *Warm Organic Craft* vs. *High-Density Telemetry* vs. *Expressive Consumer / Playful*], locked `REFERENCE STYLE & ATMOSPHERE DNA LOCK`, OKLCH 60-30-10 palette + WCAG proofs [`>= 7:1` primary ink, `>= 4.5:1` muted/CTA, `>= 3:1` ergonomic `11px` WebKit + Firefox `thin` scrollbar], typography + `--lang` leading [`1.04–1.10` default; `0.95` only `--lang en`], geometry mode `--allow-pills` / architectural default, telemetry mode `--allow-telemetry-data`, `--strict-csp` status, and PLAN C Track + exact `.splinecode` / `.glb` URL if active);
- **Smart Vision Budget Captures (max 6–8 images per round):** key stops **`0%`, `50%`, `100%`** on Desktop (`1440×900`) and Mobile (**Flagship 6.9" `440×956`** + **Compact 5.4" `360×800`**), paired with the full zero-token programmatic Reversible Multi-Phone DOM audit from **`scripts/dom-audit-probe.mjs`** (`1440 → 440 → 390 → 360 → 844×390 → 1440`) including `splineViewerAudit`, `fake3dStageHits`, `hudTextOverlaps`, `textOverTextOverlaps`, `a11yTreeSummary`, and the 2-step `verifyReal3dRender()` R12 output;
- **HARD GATE 1 Comparison Targets (Public Zero-Login UIZZE):** the **3 distinct fresh UIZZE Pack URLs (`3/3` sites queried via `--packs --limit 15 --history-file "<SKILL_DIR>/local-adaptations.md" --domain-keywords "<kw>"`, scrolled `0% → 100%`, right-sidebar `COLORS`/`TYPE`/`GEOMETRY` extracted)**, their **3 live external `domain ↗` URLs (inspected `0% → 100%`)**, and representative HD frames from all 3 sites (or documented Circuit-Breaker fallback archive captures / optional Figma target), plus verbatim log `UIZZE Multi-Site Deep Inspection: 3/3 full sites scrolled 0%->100%, sidebar tokens extracted, and live domains inspected.`;
- Output of `node "<SKILL_DIR>/scripts/count-finish.mjs"` and the live `scripts/dom-audit-probe.mjs` Playwright audit;
- List of defects already fixed in earlier rounds.

---

## What the Critic Audits (Strict Priority Order)

Inspect in this exact order and stop at the **first** dimension with a material defect:

1. **Zero-Shortcut Hard Gates — R12 Total Fake-3D Ban, R13 Smart Overlap Filter & Studio Craft (Hard Auto-Veto):**
   - **Strengthened R12 Total Fake-3D Ban, Intent-Driven Dual-Primary 3D Routing & 2-Step Real 3D Render Proof (AUTO-VETO):** Immediately veto ANY attempt to simulate a 3D object using CSS/SVG rectangles, flat SVG hexagons, CSS `preserve-3d` mock boxes, unreplaced `.splinecode` placeholders, or raw Three.js primitives (`Box`/`Cylinder`/`Sphere`/`Cone`/`Torus`) with floating labels on top. Enforce **Intent-Driven Dual-Primary 3D Routing**: **Track 3A (Local CC0 `.glb` First — Zero Login)** for 3D objects/physical subjects (products, vehicles, trophies, buildings, robots, hardware) and `--strict-csp`; **Track 1 (Spline `Templates → Motion` / `Community` + Mandatory Browser Hold)** for interactive motion/camera rigs (using **Strategy A** local `.glb` export or **Strategy B** 1 dedicated undeleted cloud `.splinecode` slot to avoid Spline's 6-file free-limit 404 trap, plus a loading poster/skeleton until `load-complete`); or **Track 2 (Seam-Locked Canvas + `9:16` mobile)**. Never rely on `canvas.toDataURL()`/`gl.readPixels()` on WebGL; veto immediately if `verifyReal3dRender()` (`scripts/dom-audit-probe.mjs`) fails either the **Network Asset Gate** (`.splinecode`/`.glb`/`.gltf`/`.hdr` `status === 200 && byteLength > 1024`, awaiting `Promise.allSettled(pending)`) or **GPU Compositor Node Screenshot** (pixel variance `> 0`), or if `splineViewerAudit.issues.length > 0`, `fake3dStageHits.length > 0`, or `blankCanvases.length > 0`. Reject any interactive 3D wrapper missing `role="region"`, `aria-label`, `aria-expanded`, working `Reset View`, keyboard focus trap, `ESC` exit, or `aria-live="polite"`.
   - **R13 Zero Text-Over-Text & 3D HUD/Label Overlap — Smart Anti-False-Positive Filter (AUTO-VETO):** Immediately veto ANY `[data-3d-label]`, tooltip, or hotspot intersecting an underlying `<h1>`, `<h2>`, `<h3>`, `<p>`, or subtitle (`hudTextOverlaps.length > 0`), or any unreadable text-over-text collision (`textOverTextOverlaps.length > 0`) after applying the 3 Smart Filter rules (ignoring inactive GSAP chapters `opacity < 0.08`/`visibility: hidden`, excluding `header`/`nav`/`[data-sticky-chrome]` pairs during `window.scrollY > 0`, and requiring `> 2px` intersection in both width and height).
   - **Geometry & Surface Integrity:** Reject pill buttons/tabs/chips/badges (`rounded-full` / `9999px`) whenever the contract uses the default architectural baseline; accept native/brand capsules cleanly ONLY when `--allow-pills` is contracted (Native Android M3, Native iOS/visionOS SwiftUI, playful consumer brand, existing capsule system, or explicit user opt-in). Enforce shadow discipline: flat/`1px` hairlines for *Architectural Editorial* vs. calibrated directional depth for *Tactile Elevation & Depth*.
   - **Context-Aware Copy Cleanliness:** Reject fake placeholder IDs (`ID-0000`, `LDN-1736`, `SYS-01`), decorative double slashes (`//`), and redundant badges (`ANTEPRIMA LIVE`, `LIVE PREVIEW`) everywhere. Allow genuine operational metrics/coordinates/timestamps ONLY in telemetry ecosystems (`--allow-telemetry-data`: Aviation, Maritime, Logistics, Medical, Robotics, Live Sports, DevOps).
   - **Ergonomic Scrollbar, Invisible Technical States & A11y Tree:** On web pages, require a palette-matched custom scrollbar with ergonomic **`10px–12px` width (`11px`, `>= 3:1` thumb/track contrast)** + Firefox `scrollbar-width: thin` inside `@supports not selector(::-webkit-scrollbar)`, zero visible debug state-switcher panels, and clean `a11yTreeSummary` (`unlabeledIconButtons.length === 0`, `headingSkips.length === 0`, `hasForcedColorsSafeFocus === true`).
2. **Task Truth, First-Viewport Clarity & High-Taste Benchmark Knockout (Anti-Template Veto):**
   - Viewport 1 proves the product's real purpose and primary action without a click, carrying unmistakable **focal media or real live product proof** (not abstract mood filler, fake testimonials, or *"Coming soon"* stubs).
   - **VETO lazy AI template compositions** (see [design-md-and-onboarding.md](design-md-and-onboarding.md)): reject *generic centered H1 + hype paragraph + 2 buttons + 3 identical equal-width icon-cards below*, reject unjustified dark-mode monoculture on editorial/hospitality/place/clinical domains, and reject `100vh` marketing hero banners pushed above utility workspaces, dashboards, news feeds, or docs.
3. **Legibility, Multilingual Typography, Browser Zoom `200%`, `a11yTreeSummary` & Reversible Multi-Phone Shield:**
   - Verify `>= 7:1` primary ink, `>= 4.5:1` muted/CTA contrast, diacritic-safe display leading (`1.04–1.10` for IT/DE/FR/ES/multi; `0.95` only `--lang en`), zero `0%–100%` scroll collisions, zero violations of the 16-Rule Reversible Mobile Shield (`440×956` 6.9" thumb arc & density, `360×800` compact, `844×390` landscape, reversible return to `1440×900`), and zero Known Regression Blacklist (`R1`–`R14+`) failures.
   - **Zoom `200%` + Deep Accessibility Tree Gate ([modern-web-and-a11y-deep-audit.md](modern-web-and-a11y-deep-audit.md)):** Verify clean reflow at **Zoom `200%`** (`horizontalOverflowPx === 0`, `clippedElements.length === 0`, `textOverTextOverlaps.length === 0`), **`a11yTreeSummary`** (`unlabeledIconButtons.length === 0`, `headingSkips.length === 0`, `hasForcedColorsSafeFocus === true`), and native Top Layer dismissal (`activeTopLayerCount` returns to `0` on `Escape`).
4. **Archetype, Public Zero-Login 3-Site UIZZE + Live-Domain Grounding & Atmosphere Fidelity (`80% Fidelity / 0% Slop`):** Confirm **3/3 fresh UIZZE Pack URLs** (right-sidebar `COLORS`/`TYPE`/`GEOMETRY` extracted) + **3/3 live external `domain ↗` URLs** were grounded `0% → 100%` without repeating generic defaults (unless Circuit-Breaker / `--strict-csp` fired), and the build honors its declared Stylistic Archetype (one of the 5 distinct archetypes — zero monoculture!) and locked `REFERENCE STYLE & ATMOSPHERE DNA LOCK` cleanly without cloning third-party branding.
5. **Fine Finish, Security & Brownfield Parity:** Alignment, touch targets (`>= 44×44px` / `48×48dp`), `:focus-visible`, Strict HTTPS Allowlist / `--strict-csp` compliance, and Brownfield functional parity (if Tier 2.5).

---

## What the Critic Returns

Strictly **ONE** highest-impact finding, or `"nothing material"`:
- **Dimension & location:** file + line or screen region, viewport, and scroll stop;
- **Evidence:** concrete fact from the screenshot / `dom-audit-probe.mjs` audit / `count-finish.mjs` output vs. contract;
- **Smallest fix:** minimal surgical change to eliminate the defect.

No score, no praise, no secondary list. Do not repeat a defect already in the fixed list unless it regressed.

---

## Subagent Dispatch Template

Invoke a fresh critic with `invoke_subagent` (`TypeName: "research"`, `Role: "Independent Creative Director"`):

```text
You are an Independent Creative Director & QA Critic (Anti UI Slop v6.2.0 — Field-Proven Zero-Shortcut Architecture). You did NOT author this UI.
Inspect the Smart-Vision screenshots (max 6-8 captures at 0%, 50%, 100% across Desktop 1440x900, Flagship 6.9" 440x956, and Compact 360x800) via read_file, plus the Design Contract, locked Stylistic Archetype & Atmosphere DNA, 3/3 UIZZE Pack URLs + right-sidebar tokens + 3/3 live domain ↗ URLs, live .splinecode/.glb asset proof, count-finish.mjs output, and Playwright dom-audit-probe.mjs (Reversible-Resize + R12 Network/GPU Compositor Screenshot + R13 Smart Overlap + a11yTreeSummary) output below.

Audit strictly in order and VETO any material violation of:
(1) Zero-Shortcut Hard Gates (R12/R13) & Studio Craft:
    - R12 Fake 3D & Dual-Primary Routing AUTO-VETO: CSS/SVG rectangles, flat SVG hexagons, raw Three.js primitives with floating labels, unreplaced .splinecode placeholders, OR verifyReal3dRender() (scripts/dom-audit-probe.mjs) failing Network Asset Gate (.splinecode/.glb/.gltf/.hdr status 200 & byteLength > 1024 awaiting Promise.allSettled) or GPU Compositor Node Screenshot variance > 0 (never canvas.toDataURL()/gl.readPixels()), OR splineViewerAudit.issues.length > 0 / fake3dStageHits.length > 0 / blankCanvases.length > 0; enforce Track 3A Local CC0 .glb First for objects/products/vehicles/hardware & --strict-csp, Track 1 Spline + Strategy A local .glb / Strategy B dedicated slot + poster for interactive rigs, and role="region"/aria-label/aria-expanded/Reset View/focus-trap/ESC/aria-live;
    - R13 Smart Overlap AUTO-VETO: ANY [data-3d-label]/tooltip/hotspot intersecting <h1>/<h2>/<h3>/<p>/subtitle (hudTextOverlaps.length > 0) or text-over-text collision (textOverTextOverlaps.length > 0) after Smart Filter (ignoring inactive GSAP chapters opacity < 0.08 / visibility: hidden, excluding header/nav/[data-sticky-chrome] during scrollY > 0, requiring > 2px overlap in both width & height);
    - Pill controls outside --allow-pills contracts; shadow mismatch (Architectural Editorial flat/1px hairlines vs. Tactile Elevation); fake AI copy (ID-0000, //, LIVE PREVIEW, or fake telemetry outside --allow-telemetry-data); missing or <10px/<3:1 ergonomic 11px WebKit + Firefox thin (@supports not selector(::-webkit-scrollbar)) custom scrollbar; visible debug panels;
(2) Task truth, First-Viewport Clarity & High-Taste Benchmark Knockout: VETO lazy generic centered hero + 3 equal icon-cards below, unjustified dark-mode monoculture, or missing focal media/real product proof in Viewport 1;
(3) OKLCH/WCAG contrast (>=7:1 primary ink, >=4.5:1 muted/CTA), multilingual display leading (1.04-1.10 for IT/DE/FR/ES; 0.95 only --lang en), Browser Zoom 200% reflow (0 overflow, 0 clipping, 0 overlap), a11yTreeSummary (unlabeledIconButtons === 0, headingSkips === 0, hasForcedColorsSafeFocus === true), 0%-100% scroll collisions, Reversible Multi-Phone Shield (6.9" 440x956 + 360x800 + 844x390 -> 1440 return), & Regressions R1-R14+;
(4) Public zero-login 3/3 full-page UIZZE Pack + 3/3 live domain ↗ grounding compliance & fidelity to declared Stylistic Archetype (5-Archetype Anti-Monoculture) + Atmosphere DNA Lock (80% fidelity / 0% AI slop);
(5) Fine craft, --strict-csp / HTTPS allowlist hygiene, Brownfield parity (Tier 2.5), & touch/focus accessibility.

Stop at the FIRST dimension with a material defect and return ONLY:
- Dimension & location (file/region + viewport + scroll %)
- Evidence (capture/audit fact vs. contract)
- Smallest concrete fix
Or return "nothing material". No score, no praise, no secondary list.

Design Contract: <contract>
3/3 Inspected UIZZE Pack URLs (0%->100%, sidebar COLORS/TYPE/GEOMETRY): <3 pack URLs + sidebar tokens>
3/3 Live Linked Websites (domain ↗, 0%->100%): <3 live domain URLs + visual notes>
Live 3D Asset Proof (.splinecode URL or CC0/Blender .glb path + verifyReal3dRender result, if PLAN C): <url/path + pass summary or N/A>
Static Count Gate (count-finish.mjs): <output>
Runtime Playwright Audit (scripts/dom-audit-probe.mjs — DOM, R13 Overlap, a11yTreeSummary & Reversible-Resize): <JSON output>
Already Fixed in Prior Rounds: <list or "none">
```

---

## Builder Loop
Fix the single highest-impact finding, re-run `count-finish.mjs`, recapture targeted affected views (staying within the 6–8 image Smart Vision Budget), and run the next round. Stop after **at most 3 rounds** or at `"nothing material"`. Keep the **best** candidate before proceeding to **PLAN 4** (with mandatory Hard Gate 4 Field-Proof).
