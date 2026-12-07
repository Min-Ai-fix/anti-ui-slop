# anti-ui-slop (`v8.1.0-open-source`)

[![npm](https://img.shields.io/npm/v/anti-ui-slop)](https://www.npmjs.com/package/anti-ui-slop)

**Field-proven, zero-shortcut UI design and frontend engineering architecture for AI coding agents.**

Supports **15 AI coding clients and local LLM environments** — Claude Code, Cursor, Antigravity, Gemini CLI, OpenAI Codex CLI, Windsurf, GitHub Copilot, Cline, Roo Code, Kilo Code, OpenCode, Continue.dev + Local Ollama, Zed Editor, Trae IDE, and Aider — with zero paid APIs, zero external npm dependencies in the bundled CLI tools, and zero hidden telemetry.

---

## Quick Install

### One-Command Interactive TUI Installer (Zero Dependencies — Windows, macOS, Linux)

```sh
npx anti-ui-slop
```

*(Direct GitHub fallback on npm v12+: `npx --allow-git=all github:Min-Ai-fix/anti-ui-slop`)*

### Standard Skills CLI (Cross-Agent)

```sh
npx skills add Min-Ai-fix/anti-ui-slop
```

Auto-detects **15 installed AI coding clients & local environments**, lets you pick **General** (all detected clients) or **Exclusive** (specific clients) and **Full Studio Suite** or **Core Only**, copies the skills side-by-side along with `OLLAMA_SYSTEM_PROMPT.md`, **automatically configures `@playwright/mcp@latest`** for compatible clients in Full Studio Suite mode (pass `--no-mcp` to skip), and runs an automatic Node syntax + readability health check:

| # | Client / Environment | CLI `--target` ID | Default Install Path |
| ---: | --- | --- | --- |
| 1 | **Claude Code** | `claude` | `~/.claude/skills` |
| 2 | **Cursor** | `cursor` | `~/.cursor/skills` |
| 3 | **Antigravity** | `antigravity` | `~/.gemini/antigravity/skills` + `~/.gemini/config/skills` |
| 4 | **Gemini CLI** | `gemini` | `~/.gemini/skills` |
| 5 | **OpenAI Codex CLI** | `codex` | `~/.codex/skills` |
| 6 | **Windsurf** | `windsurf` | `~/.codeium/windsurf/skills` |
| 7 | **GitHub Copilot** | `copilot` | `~/.github/skills` |
| 8 | **Cline** | `cline` | `~/.cline/skills` |
| 9 | **Roo Code** | `roo` | `~/.roo/skills` |
| 10 | **Kilo Code** | `kilocode` | `~/.kilocode/skills` |
| 11 | **OpenCode** | `opencode` | `~/.config/opencode/skills` |
| 12 | **Continue.dev + Local Ollama** | `continue` / `ollama` | `~/.continue/skills` + `OLLAMA_SYSTEM_PROMPT.md` |
| 13 | **Zed Editor** | `zed` | `~/.config/zed/prompts` |
| 14 | **Trae IDE** | `trae` | `~/.trae/skills` |
| 15 | **Aider** | `aider` | `~/.aider/skills` *(prints `.aider.conf.yml` `read:` snippet)* |

### Automatic Playwright MCP Setup (Full Studio Suite Only)

When you install the **Full Studio Suite** (`--bundle full`, default), `bin/cli.mjs` safely merges the standard stdio `@playwright/mcp@latest` server into existing MCP JSON configs for **9 compatible clients** (**Claude Code**, **Cursor**, **Antigravity**, **Gemini CLI**, **Windsurf**, **Cline**, **Roo Code**, **Kilo Code**, and **Trae IDE**):

```json
"playwright": {
  "command": "npx",
  "args": ["-y", "@playwright/mcp@latest"]
}
```

Existing MCP servers and any custom `playwright` entry are preserved untouched. If a config file contains invalid JSON, the installer logs a non-blocking warning and skips it without overwriting the file. Pass `--no-mcp` (or choose `n` at Step 3/3 in the interactive TUI, or select `--bundle core`) to skip MCP configuration completely.

### Global CLI or Cloned Repo (Interactive or CI / VM Non-Interactive)

```sh
# Option A — Global npm install
npm i -g anti-ui-slop && anti-ui-slop

# Option B — Clone & run locally
git clone https://github.com/Min-Ai-fix/anti-ui-slop.git
cd anti-ui-slop
node bin/cli.mjs

# Non-interactive CI / clean-VM examples
node bin/cli.mjs --yes --bundle full --target claude,cursor,ollama
node bin/cli.mjs --yes --bundle full --no-mcp --target claude
node bin/cli.mjs --yes --bundle full --dir ./.agent/skills

# Verify everything offline in ~1s
node scripts/self-test-suite.mjs
```

> **Requirements:** Node.js `>= 18` for the zero-dependency CLI scripts (`scripts/*.mjs`). Playwright MCP (or an equivalent local browser runner) is used for live site extraction and visual QA; if neither Node nor Playwright is available in an environment, the skill degrades cleanly to inline WCAG luminance math and a 21-rule manual audit.

---

## Why This Exists

Left on their own, coding agents fall into the same five UI ruts on almost every prompt:

1. **Template hero defaults:** dark background, indigo/gold glow, a fake `"GLOBAL ... INTELLIGENCE"` eyebrow, two buttons, a `2×2` stat-card grid, and a grey placeholder box on the right.
2. **Broken color and contrast math:** arbitrary hex picks, unreadable muted labels, or ignoring the user's real reference palette in favor of a generic preset.
3. **Fake 3D shortcuts:** CSS `preserve-3d` boxes, flat SVG hexagons, or dropping Khronos `DamagedHelmet.glb` into an unrelated product page with visible `15,452 tris` and `PBR Maps` debug panels left in the UI.
4. **Desktop-only CSS masquerading as responsive:** rigid `100vh` breaking mobile address bars, horizontal overflow at `360px`, unstyled `17px` Windows scrollbars, and hover-locked controls on touchscreens.
5. **Self-certified QA:** claiming `"looks great"` after `npm run build` without checking rendered pixels, keyboard focus, `200%` browser zoom, or whether a WebGL canvas actually painted anything.

`anti-ui-slop` replaces vague prompt advice with **mechanical gates**: small Node.js scripts that inspect real sites, verify OKLCH/WCAG contrast, lint source files for AI tropes and 3D debug slop, audit the live computed DOM in Playwright, and hash rendered screenshots into a verifiable SHA-256 receipt.

In **v8.0.0 ("Modular Zero-Shortcut Suite")**, the suite stays split into **6 compact `SKILL.md` modules** (every entry file is `<= 109` lines so the agent does not lose critical rules mid-context), backed by 27 deep domain playbooks loaded strictly on demand, plus a compact **39-line `OLLAMA_SYSTEM_PROMPT.md`** for local models:

| Skill Module | Scope | Lines |
| --- | --- | ---: |
| `anti-ui-slop` | Web, SaaS & Brownfield Redesign core + Zero AI Digital Footprint + triage router | 109 |
| `ui-url-cloner` | 1:1 live URL cloning (exact colors, sections, motion drivers, `./DESIGN.md`) | 89 |
| `ui-3d-spline` | Interactive 3D stages, Spline Viewer hold, subject-matched `.glb`, zero demo slop | 87 |
| `ui-qa-gate` | Isolated PLAN 3 browser audit, Deep A11y / Zoom `200%`, critique & SHA-256 receipt | 73 |
| `ui-native-mobile` | Native Android (Jetpack Compose / M3) & iOS / visionOS (SwiftUI / HIG) | 75 |
| `ui-diagrams-slides` | Editorial (`4px` grid) & Hand-Drawn (`--style hand-drawn` / `.excalidraw` v2) diagrams + `16:9` decks | 67 |

### What's New in `v8.0–v8.1`

- **Automatic Playwright MCP Configuration (`v8.1.0`):** Installing the **Full Studio Suite** via `npx anti-ui-slop` safely merges `@playwright/mcp@latest` into existing MCP JSON configs across 9 compatible clients (Claude Code, Cursor, Antigravity, Gemini CLI, Windsurf, Cline, Roo Code, Kilo Code, Trae) with zero external npm dependencies, non-blocking malformed-JSON safety, and `--no-mcp` opt-out.

- **Hand-Drawn Sketch Diagrams (`--style hand-drawn` + `.excalidraw` v2 JSON):** Alongside the crisp `4px`-grid orthogonal diagram engine, `ui-diagrams-slides` now supports organic hand-drawn inline SVGs (double-pass rough stroke helper, zero external runtime dependencies, `<title>`/`<desc>` a11y) and valid `.excalidraw` v2 JSON export.
- **Studio GSAP & Motion Choreography:** `references/cinematic-motion-engine.md` adds deterministic `gsap.context()` / `gsap.matchMedia()` cleanup (`ctx.revert()`), `ScrollTrigger.batch()` staggered grids, and `Flip.getState()` / `Flip.from()` layout transitions. `references/shader-and-framer-craft.md` adds `motion/react` `<LayoutGroup>` + `layoutId`, `<AnimatePresence mode="popLayout" initial={false}>`, calibrated spring physics, `useScroll` + `useTransform` + `useSpring`, and `useReducedMotion()`.
- **Zero AI Digital Footprint (`checkAiDigitalFootprint()`):** Mechanically enforced in `scripts/count-finish.mjs` and `ui-qa-gate` — blocks AI-giveaway identifiers (`hero-wrapper-container`, `magic-glow-card`, `ai-generated`), leaked `<meta name="generator">` AI stamps, and `Generated by AI` banners (`ai-digital-footprint` error), and flags obvious tutorial narration comments (`<!-- Hero Section -->`, `/* Header styles */`, `// Handle button click`) as `ai-obvious-comment` warnings with `0` false positives on real engineering comments.
- **15 Supported Clients + Local Ollama Bridge:** Expanded `bin/cli.mjs` auto-detection to 15 tools (including Cline, Roo Code, Kilo Code, OpenCode, Zed, Trae, Aider, and Continue.dev + Local Ollama via `~/.ollama` / `ollama --version`) and bundled [OLLAMA_SYSTEM_PROMPT.md](OLLAMA_SYSTEM_PROMPT.md) for Ollama `Modelfile`, Open WebUI, and Continue.dev.

---

## Why Choose `anti-ui-slop` Over Other UI Skills

Most UI skills for coding agents are static prompt checklists: once the context grows past a few thousand tokens, the agent quietly drops half the rules and falls back to generic dark cards, approximate hex colors, or unverified layouts. `anti-ui-slop` keeps its entry instructions short and delegates enforcement to deterministic Node.js CLIs and Playwright probes.

| Capability | Generic Prompts | Prompt-Only UI Skills | `anti-ui-slop v8.0.0` |
| --- | --- | --- | --- |
| **Verification Gates** | Build exit code only; agent self-certifies `"looks good"` | Manual visual reminders; no code-level enforcement | Mechanical static linter (`count-finish.mjs`), computed-DOM Playwright sweep (`dom-audit-probe.mjs`), Deep A11y / `200%` zoom, and anti-cheat SHA-256 visual receipts |
| **Exact Color Lock (`--from-palette`)** | Arbitrary hex picks; frequent contrast failures | Static preset palettes that overwrite brand/reference colors | Exact 1:1 preservation of extracted hex colors with 5-step OKLCH ladders, mathematical WCAG 2.1 ratios, and lightness-only hue-safe fallback |
| **1:1 Live URL Cloning** | Guesses layout and colors from memory or a single screenshot | Generic inspiration tips; drops sections and motion drivers | `extract-site-dna.mjs` single-pass DOM/CSS/font/motion probe + locked `./DESIGN.md` section map + same-state side-by-side checks |
| **Dual-Primary Real 3D** | Fake CSS `preserve-3d` boxes or `DamagedHelmet.glb` with debug UI | Unstructured Three.js snippets with no render proof | Track 1 Spline Viewer Hold (6-file guard) + Track 3A subject-matched `.glb`, hard ban on Khronos demo models & `tris`/`PBR Maps` UI, GPU compositor variance proof |
| **Hand-Drawn & Vector SVG Diagrams** | Mermaid dumps or misaligned raw SVGs missing labels | Basic SVG advice; one visual style | Editorial `4px`-grid orthogonal SVG + `--style hand-drawn` double-stroke organic SVG & `.excalidraw` v2 JSON export with native `<title>`/`<desc>` a11y |
| **Native Mobile & TV Parity** | Desktop CSS shrunk to mobile; hardcoded notch padding | Web-centric advice; iOS/Android treated as afterthoughts | Dedicated `ui-native-mobile` for Android Jetpack Compose/M3 & iOS/visionOS SwiftUI (`--allow-pills`, IME insets, TalkBack/VoiceOver) + Smart TV 10-foot overscan mode |
| **Zero AI Digital Footprint** | Boilerplate `<!-- Hero Section -->` comments & `.wrapper-box` names | Rarely checked or caught before shipping | Mechanical `checkAiDigitalFootprint()` blocks AI-giveaway identifiers, leaked `<meta>` generator stamps, and tutorial narration comments (`0` false positives) |
| **Multi-Client & Local LLM Support** | Copy-paste per tool | Targets 1–2 hosted IDEs only | Zero-dependency TUI installer auto-detecting **15 clients** (Claude Code, Cursor, Antigravity, Gemini CLI, Codex, Windsurf, Copilot, Cline, Roo, Kilo, OpenCode, Continue + Local Ollama, Zed, Trae, Aider) + `OLLAMA_SYSTEM_PROMPT.md` |
| **Context Budget & Focus** | Ad-hoc instructions lost mid-session | Monolithic 600–1,500+ line prompts prone to rule drift | **6 modular `SKILL.md` files (`67–109` lines each, all `<= 125`)** loading deep playbooks strictly on demand |

---

## 1-Prompt Real-World Benchmarks (Zero Cherry-Picking)

Every project below was built from a **single prompt** using **Gemini 4 Neon Extra High**, verified end-to-end with `count-finish.mjs`, `dom-audit-probe.mjs`, browser screenshots inspected via `read_file`, and a verified SHA-256 `visual-evidence.json` receipt (`0` unresolved findings). Benchmarks 1–3 were generated on **`v7.0.0`**; Benchmark 4 was generated on **`v8.0.0`**.

---

### Benchmark 1 — `AURA ACOUSTICS — MONOLITH-01` *(Generated from 1 Prompt on `v7.0.0` — 3D Depth-Sandwich & Scroll Choreography)*

**Exact 1-Prompt Input:**

> Use `/anti-ui-slop` with explicit PLAN C (Tier 3+) activation using **Track 1 (`<spline-viewer>`)**. Build an interactive 3D scroll-trigger product & motion showcase website in HTML/CSS/JS + Spline (`@splinetool/viewer`) for `"AURA ACOUSTICS — MONOLITH-01"`, a spatial reference studio monitor and modular CNC aluminum audio system.
>
> Requirements:
> 1. Track 1 Spline Viewer & Depth-Sandwich Stage (HG2 Mandatory Browser Hold): Open `https://app.spline.design` in Playwright, explore Community and Templates -> Motion for a high-craft interactive 3D motion scene, Remix with transparent background (`BG Color` off), and respect Spline's 6-file free limit. Layer the 3D `<spline-viewer>` in a true Depth-Sandwich over a monumental condensed display wordmark (`"MONOLITH-01"`).
> 2. Scroll-Trigger 3D Choreography & Accessible Scroll-Hijack Shield: Wire GSAP ScrollTrigger + Lenis across 4 synchronized product chapters (`01 CNC Acoustic Enclosure`, `02 Beryllium Ribbon Driver`, `03 DSP Room Calibration`, `04 Studio Reference Specs`). Default `events-target="local"` and `pointer-events: none` so passive wheel scroll drives page chapters; include `"Inspect 3D"` (`aria-expanded`), `"Reset View"`, full keyboard ARIA focus trap, instant `ESC` exit, and `aria-live="polite"` anchored in the lower-42% thumb arc on 6.9" mobile with zero HUD/text overlaps (`R13`).
> 3. Full PLAN 1 -> PLAN 4 + PLAN C execution with public zero-login UIZZE grounding, `scripts/dom-audit-probe.mjs` R12 Network + GPU Compositor Screenshot proof, R13 Smart Overlap Filter, Deep Accessibility Tree, Zoom `200%` reflow, and reversible `1440x900 -> 440x956 -> 390x844 -> 360x800 -> 844x390 -> 1440x900` loop.

| Desktop Depth-Sandwich Hero (`1440×900`) | Reversible 6.9" Flagship Mobile (`440×956`) |
| :---: | :---: |
| ![MONOLITH-01 3D Depth-Sandwich Hero](./assets/benchmarks/01-monolith-3d-hero.png) | ![MONOLITH-01 6.9-inch Mobile Layout](./assets/benchmarks/01-monolith-mobile.png) |

**What this proves technically:**
- **Real 3D Depth-Sandwich (no fake 3D, no debug panels):** The CNC monitor model sits cleanly in front of the `MONOLITH-01` display wordmark on an architectural light limestone ground — not trapped in a grey box beside stat cards, and free of `tris` / `PBR Maps` clutter.
- **Accessible Scroll-Hijack Shield:** Wheel scrolling passes through to Lenis + GSAP ScrollTrigger by default; clicking `INSPECT 3D` (anchored in the lower-42% thumb zone on mobile) unlocks camera orbit with a keyboard focus trap and instant `ESC` exit.
- **R12 GPU Compositor Proof:** Passed both the Network Asset Gate (`HTTP 200`, `byteLength > 1024`) and Playwright's GPU compositor node screenshot (`variance > 0`), avoiding the false-blank WebGL `toDataURL()` trap.

---

### Benchmark 2 — `OSSERVATORIO DOLOMITI — Marmolada Station 3343m` *(Generated from 1 Prompt on `v7.0.0` — Bilingual RU/EN Telemetry & Vector SVG)*

**Exact 1-Prompt Input:**

> Use `/anti-ui-slop`. Build the bilingual (Russian / English) web platform for `"OSSERVATORIO DOLOMITI — Marmolada Station 3343m"`, featuring glaciological monitoring, real-time structural sensor telemetry, a vector diagram of the sensing station, and an ice-core stratigraphy comparison table.
> I want it in a Dolomite Skies style.

![OSSERVATORIO DOLOMITI Russian Hero and Live Telemetry](./assets/benchmarks/02-dolomiti-hero.png)

| Editorial Orthogonal Vector SVG Diagram (Cyrillic) | Side-by-Side Ice-Core Stratigraphy Comparator (English) |
| :---: | :---: |
| ![OSSERVATORIO DOLOMITI Vector Sensing Diagram](./assets/benchmarks/02-dolomiti-diagram.png) | ![OSSERVATORIO DOLOMITI Ice-Core Stratigraphy Table](./assets/benchmarks/02-dolomiti-stratigraphy.png) |

**What this proves technically:**
- **Intentional Polarity & Multilingual Typography (`1.04–1.10` leading):** Built in a crisp alpine light palette (`Dolomite Skies`) instead of defaulting to dark mode. Long Cyrillic headings (`Станция Мармолада 3343 м`, `Баланс массы, абляция и термический профиль`) wrap cleanly across desktop and `320px`/`360px` mobile without ascender/descender collisions.
- **Editorial HTML + Inline SVG Diagram (Zero Mermaid / Zero Raster):** Authored directly on a `4px` grid with `1px` hairlines, orthogonal elbows drawn beneath boxes, opaque label masks, `8` nodes across 3 depth zones, single accent pair (`DAQ-MARM01` / `UPLINK-SAT`), and native `<title>`/`<desc>` accessibility.
- **Legitimate Domain Telemetry (`--allow-telemetry-data`):** Real 1 Hz alpine sensor metrics, `tabular-nums` alignment, live `EN | RU` switching (`Alt + L`), and an interactive ice-core stratigraphy comparator (`MAR-2026-PP` vs `MAR-1992-RF`) with `0` fake AI serial filler.

---

### Benchmark 3 — `SOLARIS DRIFT` *(Generated from 1 Prompt on `v7.0.0` — Cross-Platform Game HUD, Hangar & Smart TV 10-Foot Mode)*

**Exact 1-Prompt Input:**

> Use `/anti-ui-slop`. Build a cross-platform tactical hover-racer & mech combat game HUD and loadout menu for `"SOLARIS DRIFT"` that adapts across iOS, Android, and Smart TV (10-Foot Console Mode with D-pad/gamepad navigation and overscan safe zones).
> I want it similar to the style of Mario Kart or Formula 26.

![SOLARIS DRIFT Race HUD 1440x900](./assets/benchmarks/03-solaris-hud.png)

| Mech Bay Loadout Hangar (`1440×900`) | Smart TV 10-Foot Console Mode with Overscan Safe Zones (`1920×1080`) |
| :---: | :---: |
| ![SOLARIS DRIFT Loadout Hangar](./assets/benchmarks/03-solaris-hangar.png) | ![SOLARIS DRIFT Smart TV Overscan Safe Zones](./assets/benchmarks/03-solaris-tv-safezone.png) |

**What this proves technically:**
- **Domain-Matched Grounding (`--strict-domain`):** Grounded against live motorsport/arcade references (Formula 1 timing tower geometry, kart HUD readability) rather than recycling generic SaaS Packs.
- **Diegetic Edge-Anchored HUD:** Center viewport stays completely unobstructed for track visibility; leaderboard, lap indicator, weapons, boost/shield gauges, and circuit minimap anchor cleanly to the perimeter with explicit gamepad prompts (`LB`/`RB`, `A`/`X`/`RT`).
- **True 10-Foot Smart TV & Mobile Adaptation:** `1920×1080` TV mode applies genuine overscan safe-zone inset margins and D-pad focus rings, while `440×956` portrait and `844×390` landscape mobile views pass reversible reflow and `200%` zoom with `0px` horizontal overflow.

---

### Benchmark 4 — `KINETIC KV` *(Generated from 1 Prompt on `v8.0.0` — Hand-Drawn Architecture, `.excalidraw` Export & GSAP Simulator)*

**Exact 1-Prompt Input:**

> Use `/anti-ui-slop`. Build a lightweight single-page technical architecture & developer workflow explainer for `"KINETIC KV"`, a distributed in-memory edge cache engine.
>
> Requirements:
> 1. Activate `/ui-diagrams-slides` with `--style hand-drawn` ("diagramma a mano") to render an interactive hand-drawn sketch architecture diagram (organic double-stroke SVG paths, hand-drawn arrowheads, crisp high-contrast OKLCH palette, 1 highlighter accent, accessible `<title>`/`<desc>`, plus a button to download the `.excalidraw` JSON file);
> 2. Add a live latency & cache-hit simulation panel using calibrated Motion / GSAP transitions (`prefers-reduced-motion` safe) and `tabular-nums` metrics;
> 3. Enforce **Zero AI Digital Footprint** (zero obvious comments like `// Render hero`, zero `wrapper-box`/`slop-card` class names, zero LLM hype words) and run `count-finish.mjs` + `ui-qa-gate` Desktop/Mobile check.

![KINETIC KV Hand-Drawn Architecture Diagram and Editorial Hero](./assets/benchmarks/04-kinetic-kv-handdrawn.png)

**Silent Interactive Demo (`1440×900`, H.264, `0` audio tracks — hero pulses, interactive node clicks, and `Inject 3x Spike` simulator):**

<video src="./assets/benchmarks/04-kinetic-kv-demo.mp4" controls muted loop playsinline></video>

*(Direct video link if your viewer blocks inline HTML `<video>`: [04-kinetic-kv-demo.mp4](./assets/benchmarks/04-kinetic-kv-demo.mp4))*

**What this proves technically:**
- **Hand-Drawn Sketch SVG + Valid `.excalidraw` v2 Export (`--style hand-drawn`):** 7-node topology rendered with deterministic double-pass Bézier strokes, open-V hand-inked arrowheads, 45° crimson diagonal hachure strictly on the 2 focal nodes (`Anycast Router`, `L1 RAM Shard`), live click-to-isolate path inspection, `<title>`/`<desc>` accessibility, and a working one-click `kinetic-kv-architecture.excalidraw` download.
- **Exact Preserved Palette (`--from-palette`) & Calibrated GSAP Motion:** Grounded in light architectural editorial polarity (`#FFFFFF` ground, `#262626` ink at `15.13:1` AAA, `#B52831` crimson accent at `6.34:1`, `exactPreserved: true`). `gsap.matchMedia()` drives smooth `240–320ms` histogram bars, `tabular-nums` counters, and live `Inject 3x Spike` coalescing while collapsing cleanly under `prefers-reduced-motion: reduce`.
- **Zero AI Digital Footprint Verified (`0` errors, `0` warnings):** Passed isolated `ui-qa-gate` audit across `1440×900`, `440×956`, `390×844`, `360×800`, `844×390`, and `200%` zoom (`720×450`) with `0` `ai-digital-footprint` or `ai-obvious-comment` findings and a verified SHA-256 receipt.

---

## Core Architecture & Bundled Tools

All executable tooling lives under `scripts/` as zero-dependency ES modules (`node >= 18`):

- **Exact Color Science & Zero Preset Override (`scripts/design-intel.mjs`):**
  Synthesizes 5-step chroma-tinted OKLCH ladders (`--surface-0..4`), mathematical WCAG 2.1 contrast proofs (`>= 7:1` primary ink, `>= 4.5:1` muted & CTA, `>= 3:1` borders and ergonomic `11px` WebKit / Firefox `thin` scrollbar), and multilingual leading (`1.04–1.10` default; `0.95` only for `--lang en`).
  When grounding from a real site or reference, pass the extracted colors directly via `--from-palette "<bg,surface,ink,muted,accent[,accentInk]>"` so `bg`, `surface`, `ink`, and `accent` stay **100% pixel-identical** (`exactPreserved: true`) instead of getting overwritten by static presets. If only `muted` (`< 4.5:1`) or `scrollThumb` (`< 3:1`) misses WCAG, only its OKLCH lightness is adjusted (hue preserved) and logged explicitly as `originalHex -> adjustedHex`.
- **Domain-Filtered Public UIZZE Grounding (`scripts/search-uizze.mjs`):**
  Queries `uizze.com` strictly in **public zero-login mode** with a `12s` circuit-breaker, anti-repetition history (`local-adaptations.md`), `--domain-keywords`, and `--strict-domain`. If fewer than 3 Packs match the actual industry (`domainRelevantCount < 3`), the script refuses to pad with off-domain SaaS Packs and emits an explicit directive to inspect 3 real live websites in the target sector instead.
- **1:1 Live Site DNA Extractor (`scripts/extract-site-dna.mjs` + `ui-url-cloner`):**
  Emits a self-contained browser probe (`--print-extractor`) that scrolls a live reference URL `0% → 100%` (skipping fixed `z-index >= 50` cookie banners) and extracts exact `#RRGGBB` colors, `:root` CSS variables, loaded `document.fonts`, section-by-section grid/padding/background anatomy (`sections[]`), and active motion signatures (`sticky`, `@keyframes`, `scroll-timeline`, Lenis/GSAP/Spline/WebGL). The output locks into `./DESIGN.md` before writing a line of layout code.
- **Intent-Driven Dual-Primary 3D Pipeline (`ui-3d-spline` + `references/plan-c-3d-iframe-stage.md`):**
  Routes physical product/subject scenes directly to real, subject-matched CC0/CC-BY `.glb` assets (Poly Pizza, Kenney, Quaternius, NASA, Smithsonian, Sketchfab, or local Blender MCP) with zero login — and reserves Track 1 (`<spline-viewer>` with Mandatory Browser Hold and 6-file free-limit protection) for interactive motion/camera rigs. Generic demo models (`DamagedHelmet.glb`, `FlightHelmet`, `Duck.glb`, `Avocado.glb`) and visible 3D debug UI (`tris`, `PBR Maps`, `MetalRough`, `Gold Key`, `Wireframe`) are blocked mechanically as `error` findings by `scripts/count-finish.mjs`.
- **Isolated PLAN 3 Verification, Smart Vision Budget & Cryptographic Receipts (`ui-qa-gate`):**
  - `scripts/count-finish.mjs`: 27+ context-aware static checks (pills with `--allow-pills` auto-unlock on `.kt`/`.swift`, fake AI serials/copy, visible debug panels, Khronos demo models, 3D debug UI, **Zero AI Digital Footprint** `ai-digital-footprint` & `ai-obvious-comment`, lazy AI hero slop, guard-safe `rigid-100vh`, `toplayer-zindex-hack`, `svg-diagram-a11y`).
  - `scripts/dom-audit-probe.mjs`: Single-source Playwright probe (`--print-dom-probe`, `--print-r12-probe`) running reversible resize loops (`1440×900 → 440×956 → 390×844 → 360×800 → 844×390 → 1440×900`), R12 Network + GPU Compositor Screenshot variance checks, R13 Smart Overlap Filter, and `a11yTreeSummary` (paired with `forced-colors: active` and Zoom `200%` / `320px` reflow).
  - **Smart Vision Budget:** Caps visual `read_file` screenshot opens to `6–8` targeted captures (`0%`, `50%`, `100%` across Desktop + Mobile) per critique round while programmatic DOM sweeps cover every intermediate viewport with zero image tokens.
  - `scripts/build-visual-evidence.mjs` & `scripts/verify-visual-evidence.mjs`: Generates and verifies `uizze.visual-evidence.v1` SHA-256 receipts with **anti-cheat SHA-256 target-collision rejection** (copying a target image to a new filename fails verification) and magic-byte validation for PNG, JPEG, WebP, MP4/QuickTime MOV, and WebM.

### Honest Technical Limits

- **Local browser required for live QA:** Static linting (`count-finish.mjs`) and OKLCH synthesis (`design-intel.mjs`) work completely offline in pure Node, but live DNA extraction, R12 GPU compositor proofs, and visual comparison require Playwright MCP (or an equivalent local Chromium driver).
- **Spline Free slot cap:** Spline's free tier strictly caps active personal cloud files. When using Track 1, exporting a local `.glb` (`Strategy A`) is strongly recommended before freeing temporary workspace slots; deleting an active cloud file breaks live `.splinecode` embeds.
- **No automated script replaces human eyes:** The SHA-256 receipt proves artifact integrity and check coverage, not taste — which is why PLAN 3 requires opening actual screenshots via `read_file` and running a clean-context critique round.

---

## Security, Enterprise CSP & Privacy

- **Strict HTTPS Allowlist (11 Verified Domains):** Remote asset/media fetches are checked by `scripts/search-uizze.mjs --check-url` against 11 HTTPS-only hosts: `media.uizze.com`, `poly.pizza`, `kenney.nl`, `quaternius.com`, `3d.si.edu`, `nasa3d.arc.nasa.gov`, `dl.polyhaven.org`, `prod.spline.design`, `sketchfab.com`, plus vanilla-HTML CDN fallbacks `unpkg.com` and `cdn.jsdelivr.net`. *(Tightened from 12 domains in `v7.0.0` by removing `raw.githubusercontent.com/KhronosGroup/` to mechanically close the `DamagedHelmet.glb` demo shortcut.)*
- **Offline-First Enterprise Mode (`--strict-csp`):** Passing `--strict-csp` to `search-uizze.mjs`, `design-intel.mjs`, and `count-finish.mjs` skips all external network lookups, blocks `unpkg.com` / `cdn.jsdelivr.net` / Google Fonts / remote `<spline-viewer>` embeds, and enforces 100% locally bundled WOFF2 fonts, Three.js, Draco `.glb`, and procedural `RoomEnvironment`.
- **Zero Telemetry & Zero Credential Handling:** None of the bundled scripts phone home, collect analytics, or store credentials. On `uizze.com`, the agent operates strictly in public zero-login mode. When an interactive 3D workflow requires signing into Spline or Sketchfab, the agent pauses and holds the local Playwright browser window open for **Human-in-the-Loop login** — passwords are typed directly by the user into their local browser and are never read, stored, or transmitted to the AI model.

---

## Open-Source Attribution & License

Every tool, CLI script, and reference workflow integrated into this suite is **100% free and open-source** — no paid catalogues or commercial MCP plugins are required.

- **License:** New code, scripts, and modular skills authored for `anti-ui-slop v8.0.0-open-source` are released under the **MIT License**, while all upstream-derived files retain their original licenses verbatim in [LICENSE](LICENSE) (`Apache-2.0`) and [NOTICE](NOTICE) (`MIT` third-party notices), as declared in [MANIFEST.json](MANIFEST.json) (`Apache-2.0 AND MIT`) and detailed in [MODIFICATIONS.md](MODIFICATIONS.md).
- **Upstream & Ecosystem Attribution:**
  - **[UIZZE `anti-ui-slop` v1.4.0 (`uizze-design-v14`)](https://github.com/uizze/uizze)** and **`scripts/verify-visual-evidence.mjs`** by **Objective Company / UIZZE** (`MIT / Apache-2.0`) — original skill foundation, `count-finish.mjs` core, visual evidence receipt schema, and public catalogue API syntax.
  - **[Impeccable](https://github.com/pbakaus/impeccable)** by **Paul Bakaus** (`Apache-2.0`, preserved in [LICENSE](LICENSE)) — core design craft, critique, and Overdrive foundations.
  - **[Platform Design Skills](https://github.com/ehmo/platform-design-skills)** by **ehmo** (`MIT`, preserved in [NOTICE](NOTICE)) — Apple HIG native reference foundations.
  - **[Appllama Skills](https://github.com/Appllama/appllama-skills)** (`MIT`, preserved in [NOTICE](NOTICE)) — research, mobile controls/performance, and native verification foundations.
  - **Open-Source Community Benchmarks:** Additional v6.2–v8.0 workflow patterns (such as `./DESIGN.md` conventions, multi-viewport URL cloning discipline, editorial & hand-drawn Excalidraw-compatible SVG diagram patterns, GSAP `context`/`batch`/`Flip` & Motion `LayoutGroup`/`AnimatePresence` choreography, Zero AI Digital Footprint linting, and modern native web primitives / deep accessibility tree audits) were independently synthesized from public open-source design & web-platform repositories without copying proprietary code.
