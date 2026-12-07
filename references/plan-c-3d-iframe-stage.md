# PLAN C — Complex 3D Interactive & Triple-Track Spatial Stage Engine (v6.2.0)

> **STRICT ON-DEMAND ACTIVATION GATE:** Load **PLAN C** **EXCLUSIVELY** when the user explicitly requests a **complex 3D scroll-driven website**, a **Spline / interactive 3D stage or `<iframe>`**, a **photorealistic exploded-view product scrubber**, or **multi-act 3D storytelling**. Standard editorial sites, SaaS dashboards, e-commerce catalogs, and normal mobile apps stay lean on **PLAN 1 → PLAN 4**.

While **PLAN C** orchestrates the real 3D/spatial stage across **PLAN 1 → PLAN 3**, `SKILL.md` remains binding for all UI chrome: architectural geometry (unless `--allow-pills` is contracted), clean human copy, ergonomic **`11px` (`10–12px`) WebKit + Firefox `thin` (`>= 3:1` contrast) custom scrollbar**, OKLCH contrast, invisible technical states, **real 3D ARIA accessibility**, **Zero Text-Over-Text & 3D HUD Overlap (`R13`)**, and **Reversible Multi-Phone Compatibility (`360×800` → `440×956` 6.9" → Landscape → Desktop)**.

---

## 1. HARD GATE 2 — Total Ban on "Fake 3D" (Strengthened R12 — PLAN 3 AUTO-VETO)

> **TOTAL ZERO-SHORTCUT BAN:** Categorically forbid simulating a 3D object with **CSS/SVG rectangles**, **flat SVG hexagons or isometric polygons**, **CSS `perspective` + `preserve-3d` mock boxes**, **unreplaced `<spline-viewer>` placeholder URLs**, or **raw Three.js primitives** (`BoxGeometry`, `CylinderGeometry`, `SphereGeometry`, `ConeGeometry`, `TorusGeometry`, `OctahedronGeometry`, `IcosahedronGeometry`, `DodecahedronGeometry`) with floating text or labels slapped on top.

Build every 3D subject strictly with **genuine 3D models (`.splinecode` / `.glb`) or photorealistic filmed/rendered keyframes**. **If `<spline-viewer>` or `.glb` fails to load a real 3D mesh with non-empty, non-transparent rendered pixels (`canvas.width > 0 && canvas.height > 0`), PLAN 3 triggers an immediate `R12 AUTO-VETO`.**

**Sole Permitted Uses of Raw Primitives (Never as Visible 3D Subjects):**
- Invisible raycast hit-zones / bounding volumes (`visible: false`);
- Matte shadow-catcher floor planes (`ShadowMaterial` / `PlaneGeometry`);
- Purely abstract minimalist geometric sculptures **only** when explicitly requested by the user (and never as a silent substitute for a product, vehicle, building, character, or Spline/GLB scene).

---

## 2. Triple-Track Real 3D & Spatial Pipeline — Intent-Driven Dual-Primary 3D Routing (HARD GATE 2)

> **INTENT-DRIVEN DUAL-PRIMARY 3D ROUTING (HARD GATE 2 — ZERO LOGIN FRICTION FOR OBJECTS, ZERO DEAD `.splinecode` URLS):**
> Choose the primary 3D track strictly by **subject intent** (never force unnecessary login walls for physical objects, and never drop to fake CSS/SVG/primitives):
> 1. **3D Objects & Physical Subjects *(products, vehicles, trophies, buildings, robots, hardware, instruments)* → Primary: Track 3A (Local CC0 `.glb` First — Zero Login):** Download genuine `.glb`/`.gltf` meshes locally into `public/models/` from **Poly Pizza (`poly.pizza`)**, **Kenney (`kenney.nl`)**, **Quaternius (`quaternius.com`)**, **NASA 3D (`nasa3d.arc.nasa.gov`)**, **Smithsonian 3D (`3d.si.edu`)**, **Khronos (`raw.githubusercontent.com/KhronosGroup`)**, or **Sketchfab (`Downloadable + CC0/CC-BY`)** (+ **Blender MCP** when rigging, Decimate reduction, pivot centering, or PBR cleanup is needed). Also mandatory under **`--strict-csp`**.
> 2. **Interactive Scenes / Motion / Camera Rigs *(interactive Spline heroes, `Templates → Motion`, `Community` rigged scenes)* → Primary: Track 1 (Spline Studio + Mandatory Browser Hold):** Open `app.spline.design`, keep Playwright open for Human-in-the-Loop login reassurance (never `browser_close` prematurely), explore `Community` + `Templates → Motion`, click `Remix`, and apply the **6-File Free-Tier Limit Protocol (Strategy A or Strategy B)** below so zero cloud `.splinecode` URLs ever die.
> 3. **Photorealistic Exploded Views & Multi-Act Scroll Storytelling → Track 2 (Keyframe / FFmpeg Canvas Scrubbing + Seam-Locked Camera Connectors + Native `9:16` Mobile Chain).**

Every **PLAN C** build MUST lock its active track in **PLAN 1 & PLAN 2** using **100% free & open-source tooling/assets** and report the real loaded asset URL/path in **PLAN 4 Field-Proof (Hard Gate 4)**:

| Track | Primary Intent & Best For | Pipeline & Approved Free Sources | Mandatory Guardrails |
| --- | --- | --- | --- |
| **TRACK 3A *(DUAL-PRIMARY — Objects & `--strict-csp`)* — Local CC0 `.glb` First + Blender MCP + Studio PBR** | **Default primary for 3D objects & physical subjects** (products, vehicles, trophies, buildings, robots, hardware) and all **`--strict-csp`** offline builds | Zero-login local `.glb`/`.gltf` in `public/models/` from **Poly Pizza (`poly.pizza`)**, **Kenney (`kenney.nl`)**, **Quaternius (`quaternius.com`)**, **NASA 3D (`nasa3d.arc.nasa.gov`)**, **Smithsonian 3D (`3d.si.edu`)**, **Khronos (`raw.githubusercontent.com/KhronosGroup`)**, **Sketchfab (`Downloadable + CC0/CC-BY`)**, or local **Blender MCP** | Mandatory **Studio PBR**: `MeshStandardMaterial`/`MeshPhysicalMaterial`, `PMREMGenerator` + `RoomEnvironment` (or Poly Haven CC0 HDRI `dl.polyhaven.org`), `ACESFilmicToneMapping`, `PCFSoftShadowMap`, Draco compression, explicit `.dispose()`, **zero primitive-sculpting fallback (`R12`)** |
| **TRACK 1 *(DUAL-PRIMARY — Interactive Motion & Camera Rigs)* — Spline Studio (`Templates → Motion` / `Community`)** | **Default primary for interactive rigged scenes, motion choreography, and Spline Depth-Sandwich heroes** | **Mandatory Browser Hold** human login on `app.spline.design` → `Community` + `Templates → Motion` → `Remix` → **Strategy A (Preferred):** `Export → 3D Format → GLTF / GLB` into `public/models/` (zero dead URLs, frees slot after user consent); OR **Strategy B:** 1 dedicated active `<spline-viewer>` cloud `.splinecode` slot (never deleted!) | **Zero premature `browser_close`**; loading poster/skeleton until `load-complete`; `events-target="local"` + `pointer-events: none` default + `role="region"` + `aria-label` + `"Inspect 3D"` (`aria-expanded`) + working `Reset View` + **ARIA focus trap** + `ESC` + `aria-live="polite"` + **2-step `verifyReal3dRender()` proof** + **0 HUD/text overlap (`R13`)** |
| **TRACK 2 — Keyframe-to-Exploded-View & Seam-Locked Camera Connectors → FFmpeg Canvas Scrubbing** | Photorealistic product reveals, exploded views, multi-act architectural transitions with zero WebGL rig fragility | **Start/End Keyframes** + **Seam-Locked Camera Connectors** (last rendered frame of Scene `N` → first rendered frame of Scene `N+1`, frame-identical seam) → **FFmpeg** dual-tier Desktop (`1920px` 30fps `.webp`) + **dedicated native `9:16` portrait chain on Mobile** (`720px`, `-g 4`, `15fps`, `stillMobile` frame-0 posters) | Alpha-enabled `getContext('2d')`, `dpr <= 2`, mathematical `drawCover()`, non-blocking `img.decode()` preloader, nearest-frame fallback, zero black flashes |

---

## 3. Track 1 Spline Mandatory Browser Hold, 6-File Free-Tier Protocol & Track 3A Local CC0 `.glb` / Blender MCP Handoff

### 3A. Mandatory Browser Hold, Resilient 5-Step Playbook & 6-File Free-Tier Slot Protection (Track 1)

> **MANDATORY BROWSER HOLD (HARD GATE 2 — STRICTLY BINDING FOR INTERACTIVE SPLINE / SKETCHFAB):**
> When Playwright opens `https://app.spline.design` (or `https://sketchfab.com`), **IT IS STRICTLY FORBIDDEN to call `browser_close`, abandon the tab, or jump to writing code before completing the human-agent flow below.**
> 1. **KEEP THE PLAYWRIGHT WINDOW OPEN** until the user completes login and you export the real `.glb` (Strategy A) or `.splinecode` URL (Strategy B), or the user explicitly opts out;
> 2. **IF NOT LOGGED IN**, ask the user to sign in inside the open browser window, explicitly reassuring them that Playwright is local and **no password is ever read, saved, or sent to the AI model**;
> 3. **WAIT FOR LOGIN**, explore **`Community`** + **`Templates → Motion`**, click **`Remix`**, and export using **Strategy A (Local `.glb` Export — Preferred)** or **Strategy B (Dedicated Live `.splinecode` Slot)**;
> 4. **ONLY IF THE USER EXPLICITLY SAYS *"I don't want to log in / use Track 3 .glb"*** (*"non voglio loggarmi / usa Track 3 .glb"*) may you pivot to **Track 3A**, downloading a real zero-login `.glb` from **Poly Pizza / Kenney / Quaternius / NASA / Smithsonian** (never fake CSS/SVG/primitives!).

> **SPLINE 6-FILE FREE-TIER LIMIT — ZERO DEAD `.splinecode` URLS:**
> Free Spline accounts allow **at most 6 files** in `My files`. **Deleting a file from `My files` permanently breaks its cloud `https://prod.spline.design/.../scene.splinecode` URL (`404` in production!).** Enforce one of these two strategies explicitly:
> - **Strategy A *(Preferred — Permanent Local Ownership, Zero Slot Lock)*:** Inside Spline Studio, click **`Export → 3D Format → GLTF / GLB`** and save the exported mesh locally to `public/models/<scene>.glb`, rendering it via Track 3A Studio PBR (`initStudioPbrStage`). **Only AFTER confirming the local `.glb` renders cleanly** — and with **explicit user consent** — delete the temporary working file from Spline `My files` so the user's free slots stay open with zero broken production links.
> - **Strategy B *(Live Cloud `<spline-viewer>` Runtime)*:** When the build specifically needs Spline's live cloud `.splinecode` interactivity/events, keep **1 dedicated active file slot** in `My files` and **NEVER delete that file** while the project depends on its cloud URL. Always pair `<spline-viewer>` with a matching-surface poster/skeleton placeholder until `load-complete` to prevent blank flashes on slow networks.

> **Resilient UI Discovery Principle:** Always locate Spline controls semantically by **ARIA role + visible text** (`browser_snapshot` / accessible name) paired with **direct URL fallbacks** — **NEVER** hardcode fragile CSS class selectors that break when Spline updates its web UI.

Execute these **5 exact steps** whenever sourcing or customizing a Track 1 Spline scene via Playwright MCP:

1. **STEP 1 — Entry Point & Open App (`viewer.spline.design` / `app.spline.design`):**
   - If starting on the public viewer/docs page (`https://viewer.spline.design`), locate the semantic `"Open App"` link/button by role and text.
   - If Spline's public landing layout changes or `"Open App"` is absent, fall back directly to `https://app.spline.design`.

2. **STEP 2 — Mandatory Browser Hold, Human-in-the-Loop Login & Explicit Privacy Reassurance:**
   - Detect whether a login screen or expired session is shown (`Sign in`, `Log in`, or absence of the workspace sidebar containing `"Home"`, `"Templates"`, and `"Community"`).
   - **If valid session cookies are already active (workspace sidebar visible):** skip directly to **STEP 3** without interrupting the user.
   - **If an auth wall is detected:** **DO NOT call `browser_close` and DO NOT jump to coding!** Keep the Playwright window open, never read password inputs or capture credentials, pause immediately, and present this clear reassurance in the user's conversation language:
     - *English (global default):*
       > *"I am keeping the Playwright browser window open on Spline so we can source a genuine 3D scene. Please sign in directly inside the open browser window — you can enter your credentials safely because this Playwright browser runs locally on your machine and no password is ever read, saved, or sent to the AI model. Let me know once you finish logging in so I can explore Community & Templates → Motion, Remix the scene, and export the live `.splinecode` URL (or reply explicitly `'I don't want to log in / use Track 3 .glb'` if you prefer a free CC0 `.glb` from Poly Pizza / Kenney / Quaternius / NASA / Smithsonian)."*
     - *Italian verbatim template:*
       > *"Mantengo aperta la finestra del browser Playwright su Spline per importare una vera scena 3D. Effettua l'accesso direttamente nella finestra aperta: puoi inserire le tue credenziali in totale sicurezza perché il browser Playwright è locale sul tuo computer e nessuna password viene mai letta, salvata o inviata al modello. Appena hai completato il login fammi sapere così esploro Community e Templates → Motion, clicco Remix ed esporto il vero URL `.splinecode` (oppure scrivimi esplicitamente `'non voglio loggarmi / usa Track 3 .glb'` se preferisci un vero `.glb` gratuito da Poly Pizza / Kenney / Quaternius / NASA / Smithsonian)."*
   - Wait for the user's response and resume inside the **same open Playwright session** as soon as login succeeds and the workspace dashboard loads.

3. **STEP 3 — Mandatory Dual Exploration: `Community` (Priority) + `Templates → Motion`:**
   - Using semantic text/role matching in the workspace sidebar (independent of DOM structure):
     1. **`Community` (Mandatory Primary Pass):** Always open **`Community`** (`Explore` / `Search Community` search bar) to discover genuine community-built 3D scenes matching the project domain.
     2. **`Templates → Motion` (Complementary Exploration):** Also explore **`Templates`** filtered to **`Motion`** to evaluate pre-rigged animated and scroll-driven templates before locking the final scene.

4. **STEP 4 — `Remix` in Studio Mode & Project Adaptation:**
   - Open the chosen scene card from **Community** (or **Templates**) and click the semantic **`Remix`** button to clone it into the user's **Spline Studio Editor**.
   - Inside Studio Editor:
     - Preserve high-craft original animations, studio lighting, and 3D physics;
     - Adapt 3D text, materials, or accent palette to match the locked OKLCH Design Contract, and set **`BG Color` to Transparent / Off** whenever the 3D subject composes in **Depth-Sandwich** over monumental display typography.

5. **STEP 5 — Export (`Strategy A: Local GLB` Preferred OR `Strategy B: Live .splinecode`), Field-Proof Recording & Version-Proof Fallback:**
   - In the top-right bar of Studio Editor, click **`Export`**:
     - **Strategy A *(Preferred — Avoids 6-File Free Limit & Broken Cloud URLs)*:** Open **`3D Format → GLTF / GLB`**, export the mesh locally into `public/models/<scene>.glb`, verify it renders in Track 3A (`initStudioPbrStage`), and **only after verification + user consent** delete the temporary slot from `My files`.
     - **Strategy B *(Live Cloud `<spline-viewer>` Runtime — Keep 1 Dedicated Slot Undeleted)*:** Open the **`Viewer`** tab (or **`Code`** / **`Play Settings`**):
       - **Free-Account Paywall Guard:** Set `Logo: Off` only if unlocked on the user's Spline plan (if clicking it triggers a paid Spline Super/Pro upgrade modal, dismiss/ignore the modal, leave the setting untouched in Studio, and rely on the runtime Shadow-DOM `#logo` removal in Section 5).
       - Set **`Background: Off / Transparent`** and disable direct page-scroll capture whenever it conflicts with Lenis or native page scroll;
       - Copy the **real exported `.splinecode` URL** (`https://prod.spline.design/.../scene.splinecode`, NEVER a placeholder!), validate it with `node "<SKILL_DIR>/scripts/search-uizze.mjs" --check-url "<url>"`, **keep that single active file slot undeleted in `My files`**, and **record this exact URL for PLAN 4 Mandatory Field-Proof (Hard Gate 4)**;
       - Mount `@splinetool/viewer` using `<spline-viewer url="<real-splinecode-url>" loading-anim-type="none" events-target="local">` (preferring local NPM import `npm i @splinetool/viewer` + `import '@splinetool/viewer'`, or allowlisted CDN fallback only for bundler-free vanilla HTML outside `--strict-csp`) paired with a matching-surface poster/skeleton placeholder until `load-complete` and the mandatory scroll-hijack shield (`pointer-events: none` default + accessible `"Inspect 3D"` / `Reset View` / `ESC` + full ARIA focus trap + `aria-live="polite"` in Section 5 below).
   - **Resilient Version-Proof Rule & Self-Healing Memory:** If a future Spline update renames or relocates editor panels (`Export`, `3D Format`, `Viewer`, `Play Settings`, `Code`), inspect the live editor visually via Playwright (`browser_snapshot` + `browser_take_screenshot` + `read_file`) to locate the equivalent export command without ever breaking on rigid selectors, and record the dated UI mapping in `<SKILL_DIR>/local-adaptations.md` for future sessions.

### 3B. Track 3A — Local CC0 `.glb` First (Zero Login), Sketchfab Mandatory Browser Hold & Blender MCP Handoff

1. **Direct CC0 `.glb` Repositories (Primary Zero-Login Path for 3D Objects, Physical Products, Vehicles, Trophies, Buildings, Hardware & `--strict-csp`):**
   - Download a genuine real-mesh `.glb` / `.gltf` into `public/models/` from **Poly Pizza (`poly.pizza`)**, **Kenney (`kenney.nl`)**, **Quaternius (`quaternius.com`)**, **NASA 3D (`nasa3d.arc.nasa.gov`)**, **Smithsonian 3D (`3d.si.edu`)**, or **Khronos (`raw.githubusercontent.com/KhronosGroup`)**. Record the downloaded `.glb` path and exact source URL for **PLAN 4 Field-Proof**.
2. **Sketchfab (`sketchfab.com`) Mandatory Browser Hold Protocol:**
   - If valid cookies exist, proceed directly. If a `Sign in` / `Log in` wall appears, **DO NOT call `browser_close` and DO NOT jump to coding** — keep the Playwright browser window open, pause politely with the same local-browser privacy reassurance (no password is ever read, saved, or sent to the model), and resume once authenticated (or pivot to Poly Pizza / Kenney / Quaternius / NASA / Smithsonian if the user explicitly declines login).
3. **Sketchfab License & Attribution Hygiene:**
   - Filter exclusively to **`Downloadable`** models licensed under **`CC0`** or **`CC-BY`**.
   - For every `CC-BY` asset, automatically add proper creator attribution (title, author, license link) inside the project's `NOTICE` file and footer credits.
4. **Sketchfab / CC0 → Blender MCP Auto-Rigging & Optimization Handoff:**
   - Whenever a downloaded Sketchfab/CC0 `.glb`/`.fbx`/`.obj` needs **rigging, skinning, pivot centering, polygon reduction (Decimate modifier for `< 3MB` mobile budget), or PBR material conversion**, pause and ask the user to **open Blender (with Blender MCP active)**.
   - Once connected, use Blender MCP to import the mesh, center pivots, apply Decimate / rigging / PBR cleanup, and export the final Draco-ready `.glb` straight into the project's local `public/models/` directory for Three.js / React Three Fiber.

---

## 4. Enterprise Security: Strict HTTPS Domain Allowlist (12 Domains) & `--strict-csp` Offline-First Mode

- **Strict HTTPS Allowlist (12 Approved Domains):** Every remote asset or 3D scene URL must originate strictly from:
  `media.uizze.com`, `poly.pizza`, `kenney.nl`, `quaternius.com`, `3d.si.edu`, `nasa3d.arc.nasa.gov`, `raw.githubusercontent.com/KhronosGroup`, `dl.polyhaven.org`, `prod.spline.design`, `sketchfab.com`, plus CDN fallbacks **`unpkg.com`** and **`cdn.jsdelivr.net`** *(for bundler-free vanilla HTML projects ONLY when `--strict-csp` is NOT active)*. Validate URLs with `node "<SKILL_DIR>/scripts/search-uizze.mjs" --check-url "<url>" [--strict-csp]`.
- **`--strict-csp` / Offline-First Enterprise Mode:** When strict Content-Security-Policy or zero external CDN policy applies, **`unpkg.com`, `cdn.jsdelivr.net`, and all external CDNs are blocked** (`search-uizze.mjs --check-url ... --strict-csp` exits `2`, and `count-finish.mjs --strict-csp` flags them as errors). Automatically choose **Track 3 (Self-Hosted Local `.glb` + local npm Three.js + procedural `RoomEnvironment`)** or **Track 2 (Local `.webp` Canvas)**.

---

## 5. Accessible Track 1 Pattern — `<spline-viewer>` Depth-Sandwich + ARIA Focus Trap & `aria-live`

**Viewer Loading Priority:**
1. **Bundled Apps (Vite / Next.js / React — Preferred):** Install and import `@splinetool/viewer` locally via NPM (`npm i @splinetool/viewer` → `import '@splinetool/viewer';`) so the viewer runtime ships in your bundle with zero external script CDN dependency.
2. **Bundler-Free Vanilla HTML (Non-`--strict-csp` Fallback Only):** Load `<script type="module" src="https://unpkg.com/@splinetool/viewer/build/spline-viewer.js"></script>` (or `cdn.jsdelivr.net`) — both are allowlisted under standard mode and automatically blocked under `--strict-csp`.

Every interactive 3D stage MUST be screen-reader and keyboard safe: `role="region"`, descriptive `aria-label`, `"Inspect 3D"` toggle carrying `aria-expanded`, complete keyboard focus trap while 3D inspection is active, instant `ESC` exit returning focus to the toggle, and `aria-live="polite"` status announcements. **HARD GATE 3 (`R13`):** Anchor any `[data-3d-label]`, hotspot, or tooltip strictly in calibrated lateral margins (`left`/`right` or bottom edges) so it NEVER intersects `<h1>`, `<h2>`, `<p>`, or subtitles at the center of the viewport:

```html
<!-- Accessible Depth-Sandwich Stage: Z0 ground -> Z1 monumental type -> Z2 <spline-viewer> -> Z3 architectural chrome -->
<section
  id="stage-3d-region"
  role="region"
  aria-label="Interactive 3D architectural centerpiece"
  data-3d-stage
  class="hero-stage relative min-h-[100svh] overflow-x-clip"
>
  <h1 class="hero-display pointer-events-none relative z-10 select-none">ARCHITECTURAL FORM</h1>

  <!-- Poster / skeleton placeholder visible on slow networks until Spline fires load-complete -->
  <div
    id="stage-3d-poster"
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-[15] grid place-items-center transition-opacity duration-300"
  >
    <img src="./assets/stage-3d-poster.webp" alt="" class="h-full w-full object-contain opacity-90" />
  </div>

  <!-- MANDATORY: Paste the REAL .splinecode URL exported in Section 3A Step 5 (count-finish.mjs & PLAN 3 AUTO-VETO placeholders!) -->
  <spline-viewer
    id="hero-spline"
    url="https://prod.spline.design/REPLACE_WITH_SCENECODE/scene.splinecode"
    loading-anim-type="none"
    background="transparent"
    events-target="local"
    tabindex="-1"
    class="pointer-events-none fixed inset-0 z-20 h-[100dvh] w-full"
  ></spline-viewer>

  <!-- Screen-reader live status announcements for 3D mode transitions -->
  <div id="stage-3d-status" class="sr-only" aria-live="polite" aria-atomic="true"></div>

  <!-- Inspect 3D Control Group (sharp architectural border, lower 42% thumb arc on 6.9" mobile) -->
  <div id="stage-3d-hud" class="fixed bottom-6 right-6 z-40 flex items-center gap-2">
    <button
      id="reset-3d"
      type="button"
      hidden
      class="border px-3 py-3 text-sm"
    >
      Reset View
    </button>
    <button
      id="toggle-3d"
      type="button"
      data-3d-toggle
      aria-expanded="false"
      aria-controls="hero-spline"
      class="border px-4 py-3 text-sm"
    >
      Inspect 3D
    </button>
  </div>
</section>
```

```js
/**
 * TRACK 1 Accessible Controller: strips Spline shadow-DOM logo/background,
 * preserves scroll pass-through (pointer-events: none), and enforces full keyboard
 * ARIA focus trap + ESC exit + aria-live="polite" announcements while inspecting 3D.
 */
export function wireSplineDepthSandwich({ viewerEl, regionEl, hudEl, toggleBtn, resetBtn = null, posterEl = null, statusEl, onResetView = null }) {
  let inspecting = false;

  const hidePoster = () => {
    if (!posterEl) return;
    posterEl.style.opacity = '0';
    posterEl.setAttribute('hidden', '');
  };

  const stripLogoAndBg = () => {
    const root = viewerEl?.shadowRoot;
    if (!root) return;
    const logo = root.querySelector('#logo');
    if (logo) logo.remove();
    const canvas = root.querySelector('canvas');
    if (canvas) canvas.style.background = 'transparent';
  };

  const onLoadComplete = () => {
    stripLogoAndBg();
    hidePoster();
  };

  viewerEl.addEventListener('load-complete', onLoadComplete);
  const initTimer = setTimeout(stripLogoAndBg, 600);

  const getTrapFocusables = () => {
    const items = [viewerEl, ...hudEl.querySelectorAll('button:not([hidden]):not([disabled]), [tabindex]:not([tabindex="-1"])')];
    return items.filter((el) => el && !el.hasAttribute('hidden'));
  };

  const announce = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = '';
    requestAnimationFrame(() => { statusEl.textContent = msg; });
  };

  const setInspect = (active) => {
    inspecting = Boolean(active);
    viewerEl.style.pointerEvents = inspecting ? 'auto' : 'none';
    viewerEl.setAttribute('events-target', inspecting ? 'global' : 'local');
    viewerEl.setAttribute('tabindex', inspecting ? '0' : '-1');
    regionEl.setAttribute('data-3d-inspecting', String(inspecting));
    toggleBtn.setAttribute('aria-expanded', String(inspecting));
    toggleBtn.textContent = inspecting ? 'Exit 3D (ESC)' : 'Inspect 3D';
    if (resetBtn) resetBtn.hidden = !inspecting;

    if (inspecting) {
      announce('3D inspection active. Drag to orbit or use arrow keys. Press Escape to return to page scroll.');
      viewerEl.focus();
    } else {
      announce('Exited 3D inspection. Page scroll restored.');
      toggleBtn.focus();
    }
  };

  const onToggleClick = () => setInspect(!inspecting);
  const onResetClick = () => {
    if (typeof onResetView === 'function') {
      onResetView(viewerEl);
    } else {
      viewerEl.dispatchEvent(new CustomEvent('spline-reset-view', { bubbles: true }));
    }
    announce('3D view reset to default framing.');
    viewerEl.focus();
  };
  const onKeyDown = (e) => {
    if (!inspecting) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setInspect(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getTrapFocusables();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  viewerEl.style.pointerEvents = 'none';
  viewerEl.setAttribute('events-target', 'local');
  toggleBtn.addEventListener('click', onToggleClick);
  if (resetBtn) resetBtn.addEventListener('click', onResetClick);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    clearTimeout(initTimer);
    viewerEl.removeEventListener('load-complete', onLoadComplete);
    toggleBtn.removeEventListener('click', onToggleClick);
    if (resetBtn) resetBtn.removeEventListener('click', onResetClick);
    window.removeEventListener('keydown', onKeyDown);
  };
}
```

---

## 6. Track 2 Pattern — Keyframe-to-Exploded-View, Seam-Locked Camera Connectors & Native `9:16` Mobile Chain

Deliver cinema-grade photorealism with zero WebGL modeling fragility:
1. Acquire locked-camera **Start Frame** (`0%` intact) and **End Frame** (`100%` exploded/transformed) via `image-generator` or user assets.
2. **Path 2A (Multi-Act Video & Seam-Locked Camera Connectors):**
   - **Frame-Identical Seam Handoff:** For multi-act scroll-scrubbed journeys (`Act N` → `Act N+1`), extract the **last rendered frame of Scene `N`** (`ffmpeg -v error -sseof -0.15 -i act_N.mp4 -frames:v 1 -q:v 2 last_N.png`) as the connector's **Start Frame** and the **first rendered frame of Scene `N+1`** (`ffmpeg -v error -ss 0 -i act_N+1.mp4 -frames:v 1 -q:v 2 first_N1.png`) as the connector's **End Frame** — always extracted from the rendered videos, never original pre-motion stills, so scrubbing crosses scene boundaries with zero visual pop.
   - **Dedicated Native `9:16` Portrait Mobile Variant:** On mobile viewports (`< 768px`), ship a **dedicated vertical `9:16` portrait chain** (frame-locked against its own rendered `9:16` frames, `scale=720:-2`, tighter GOP `-g 4` for fast phone seeking, `15fps` `.webp` + matching `stillMobile` frame-0 posters so painting never flashes from landscape to portrait) instead of silently center-cropping `16:9` desktop clips (which discards ~74% of horizontal composition). Run the FFmpeg dual-tier script from [cinematic-motion-engine.md](cinematic-motion-engine.md) into the alpha-enabled HiDPI `<canvas>` scrubber.
3. **Path 2B (4 Locked Keyframes Only — `0%`, `33%`, `66%`, `100%`):** Drive a calibrated optical crossfade + micro-zoom scrubber on HiDPI `<canvas>`:

```js
/**
 * TRACK 2B: Multi-Keyframe Exploded-View HiDPI Canvas Crossfade Scrubber (0%, 33%, 66%, 100%)
 */
export function createKeyframeExplodedScrubber(canvas, keyframeUrls) {
  // Keep alpha channel enabled so clearRect stays transparent under alpha .webp
  // keyframes and blends seamlessly onto the page's OKLCH background.
  const ctx = canvas.getContext('2d');
  const imgs = new Array(keyframeUrls.length);
  let viewW = 0;
  let viewH = 0;
  let currentProgress = 0;

  const drawCoverScaled = (img, alpha, zoom = 1) => {
    if (!img?.naturalWidth || !viewW || !viewH || alpha <= 0.001) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = viewW / viewH;
    let rw;
    let rh;
    if (imgRatio > canvasRatio) {
      rh = viewH * zoom;
      rw = rh * imgRatio;
    } else {
      rw = viewW * zoom;
      rh = rw / imgRatio;
    }
    const ox = (viewW - rw) / 2;
    const oy = (viewH - rh) / 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, ox, oy, rw, rh);
  };

  const render = (progress) => {
    currentProgress = Math.min(1, Math.max(0, Number(progress) || 0));
    const maxIdx = Math.max(0, imgs.length - 1);
    const scaled = currentProgress * maxIdx;
    const i0 = Math.floor(scaled);
    const i1 = Math.min(maxIdx, i0 + 1);
    const t = scaled - i0;
    const blend = t * t * (3 - 2 * t);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, viewW, viewH);
    drawCoverScaled(imgs[i0], 1, 1 + blend * 0.025);
    if (i1 !== i0 && imgs[i1]) {
      drawCoverScaled(imgs[i1], blend, 1.025 - blend * 0.025);
    }
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    viewW = width;
    viewH = height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render(currentProgress);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const ready = Promise.all(
    keyframeUrls.map(async (url, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      imgs[idx] = img;
    })
  ).then(() => {
    resize();
    render(0);
  });

  return { ready, render, destroy: () => ro.disconnect() };
}
```

---

## 7. Track 3 Pattern — Real CC0 `.glb` / Local Blender MCP + Studio PBR Rig (`--strict-csp` Safe)

Load **only real `.glb`/`.gltf` models** from allowlisted CC0/CC-BY repositories or local **Blender MCP**, lit with `PMREMGenerator` + `RoomEnvironment` (preferred for `--strict-csp` offline-first) or a CC0 HDRI from `dl.polyhaven.org`, `ACESFilmicToneMapping`, and `PCFSoftShadowMap`:

```js
/**
 * TRACK 3: Studio PBR Lighting & Real Draco .glb Rig (Three.js — Strict-CSP compatible)
 */
export async function initStudioPbrStage({ canvas, glbUrl, hdrUrl = null, THREE, GLTFLoader, DRACOLoader, RoomEnvironment, RGBELoader }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;

  if (hdrUrl && RGBELoader) {
    const hdr = await new RGBELoader().loadAsync(hdrUrl);
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    envRT = pmrem.fromEquirectangular(hdr);
    scene.environment = envRT.texture;
    hdr.dispose();
  } else {
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
  }

  const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.2);
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcfe0ff, 1.1);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  const gltf = await loader.loadAsync(glbUrl);

  gltf.scene.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material && (obj.material.isMeshStandardMaterial || obj.material.isMeshPhysicalMaterial)) {
        obj.material.envMapIntensity = 1.15;
        obj.material.needsUpdate = true;
      }
    }
  });
  scene.add(gltf.scene);

  return {
    renderer,
    scene,
    model: gltf.scene,
    dispose: () => {
      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
      envRT?.dispose?.();
      pmrem.dispose();
      draco.dispose();
      renderer.dispose();
    },
  };
}
```

---

## 8. Accessible Scroll ↔ 3D Iframe `postMessage` Bridge (Origin-Verified + ARIA Focus Trap)

When embedding a sandboxed 3D `<iframe>`, enforce `pointer-events: none` by default, origin-verified `postMessage`, `aria-expanded` toggle, keyboard focus trap, `ESC` exit, and `aria-live="polite"` announcements:

```js
/**
 * Parent-side Accessible Scroll <-> 3D Iframe Bridge (rAF-throttled, origin-verified, ARIA focus trap)
 */
export function create3DIframeBridge({ iframe, targetOrigin, toggleBtn = null, statusEl = null, onStageReady, onHotspotSelect }) {
  let stageReady = false;
  let queuedPayload = null;
  let rafPending = false;
  let interactive = false;

  const post = (type, payload = {}) => {
    if (!iframe?.contentWindow) return;
    if (!stageReady && type !== 'HANDSHAKE_ACK') {
      queuedPayload = { type, payload };
      return;
    }
    iframe.contentWindow.postMessage({ channel: 'anti-ui-slop:3d-stage', type, payload }, targetOrigin);
  };

  const announce = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = '';
    requestAnimationFrame(() => { statusEl.textContent = msg; });
  };

  const setInteractive = (enabled) => {
    interactive = Boolean(enabled);
    iframe.style.pointerEvents = interactive ? 'auto' : 'none';
    iframe.setAttribute('tabindex', interactive ? '0' : '-1');
    iframe.setAttribute('aria-label', interactive ? 'Interactive 3D scene active' : 'Scroll-driven 3D stage');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(interactive));
      toggleBtn.textContent = interactive ? 'Exit 3D (ESC)' : 'Inspect 3D';
    }
    announce(interactive ? '3D iframe inspection active. Press Escape to exit.' : 'Exited 3D iframe inspection. Page scroll restored.');
    if (interactive) iframe.focus();
    else toggleBtn?.focus();
    post('INTERACT_MODE', { interactive });
  };

  const syncScroll = (progress, chapterIndex, velocity = 0) => {
    const p = Math.min(1, Math.max(0, Number(progress) || 0));
    queuedPayload = { type: 'SCROLL_PROGRESS', payload: { progress: p, chapterIndex, velocity } };
    if (rafPending || !stageReady) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      if (queuedPayload) post(queuedPayload.type, queuedPayload.payload);
    });
  };

  const syncViewport = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tier = reduced ? 'safe' : (vw < 768 ? 'balanced' : 'ultra');
    post('VIEWPORT_SYNC', {
      width: vw,
      height: vh,
      dpr: Math.min(window.devicePixelRatio || 1, tier === 'ultra' ? 2 : 1.5),
      orientation: vw > vh ? 'landscape' : 'portrait',
      tier,
      reducedMotion: reduced,
    });
  };

  const onMessage = (event) => {
    if (event.origin !== targetOrigin) return;
    const msg = event.data;
    if (!msg || msg.channel !== 'anti-ui-slop:3d-stage') return;
    if (msg.type === 'STAGE_READY') {
      stageReady = true;
      post('HANDSHAKE_ACK', {});
      syncViewport();
      if (queuedPayload) post(queuedPayload.type, queuedPayload.payload);
      onStageReady?.(msg.payload);
    } else if (msg.type === 'HOTSPOT_SELECT') {
      onHotspotSelect?.(msg.payload);
    } else if (msg.type === 'EXIT_INTERACT') {
      setInteractive(false);
    }
  };

  const onKeyDown = (e) => {
    if (!interactive) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setInteractive(false);
    } else if (e.key === 'Tab' && toggleBtn) {
      e.preventDefault();
      if (document.activeElement === iframe) toggleBtn.focus();
      else iframe.focus();
    }
  };

  const ro = new ResizeObserver(syncViewport);
  ro.observe(iframe);
  window.addEventListener('message', onMessage);
  window.addEventListener('keydown', onKeyDown);
  iframe.style.pointerEvents = 'none';

  return {
    syncScroll,
    setInteractive,
    sendChapter: (chapterIndex, cameraPreset) => post('CHAPTER_ENTER', { chapterIndex, cameraPreset }),
    destroy: () => {
      ro.disconnect();
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
```

#### Mandatory Child-Side Snippet (Inside the 3D `<iframe>` — Prevents `Escape` Focus Trap)
When the user clicks inside an interactive 3D `<iframe>`, browser keyboard events fire on the child `window`, not the parent `window`. Always wire this child-side listener inside the iframe AND keep the parent `"Exit 3D (ESC)"` button visible and clickable outside the iframe:

```js
/**
 * Child-side (inside 3D iframe) Escape forwarder so pressing ESC while focused
 * inside the 3D canvas always exits Inspect Mode cleanly on the parent page.
 */
export function wire3DIframeChildExit({ parentOrigin }) {
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      window.parent.postMessage({ channel: 'anti-ui-slop:3d-stage', type: 'EXIT_INTERACT' }, parentOrigin);
    }
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}
```

---

## 9. The 8 Production 3D Scroll-Physics Formulas & 3-Tier Device Scaling

Apply exclusively to real Track 1 / Track 2 / Track 3 assets:
1. **Diegetic Logo-to-3D Hook** | 2. **Scroll-Coupled Rig & Harmonic Sway** (`lerp(SHORT, LONG, p)`, `Math.sin(t * 2) * 0.03`) | 3. **Split-Screen 3D Stage + Horizontal Road Track** (`translate3d(-p * maxShift, 0, 0)`, collapsing vertically below `768px`) | 4. **Wheel Kinematics** (`-(dist / radius)`) | 5. **Dark-Interior 110° Portal Scene Swap** (swap at peak darkness `p ≈ 0.50`) | 6. **Locked-Angle Time-Lapse Crossfade** | 7. **Functional Narrative Milestone Counter** | 8. **Interactive Hit-Strip Elevation Picker** (`<button aria-label="Inspect Level 07">`).

| Runtime Tier | Target Devices | Rendering Strategy & Budget | Reversible Resize |
| --- | --- | --- | --- |
| **Tier Ultra** | Desktop (`>= 1024px`) | Track 1 `<spline-viewer>`, Track 2 `1920px` 30fps `.webp`, or Track 3 local Draco `.glb` + PBR (`dpr <= 2`) | Instant `ResizeObserver` + `ScrollTrigger.refresh()` |
| **Tier Balanced** | **6.9" Flagship (`440×956`)**, 6.1" (`390×844`), 5.4" (`360×800`) | Mobile-lite `.glb` (`< 3MB`, `dpr <= 1.5`, zero `EffectComposer`) OR Track 2 `720px` 15fps `.webp` / 4-keyframe `<canvas>`; `"Inspect 3D"` in **lower 42% thumb arc** | Wrap Desktop/Mobile rigs in `gsap.matchMedia()` so Desktop ↔ 6.9" ↔ 5.4" ↔ Landscape cleanly reverts |
| **Tier Safe** | `prefers-reduced-motion`, `webglcontextlost`, weak GPU | Crisp high-res keyframe poster + 2.5D CSS/SVG chapters | Zero black box, zero JS crash |

---

## 10. PLAN C Automated Playwright Audit Checklist (Executed in PLAN 3 — Hard Gates 2, 3 & 4)

1. **R12 Real-3D Render Proof — Network Asset Gate + GPU Compositor Screenshot (AUTO-VETO):** Confirm Intent-Driven Dual-Primary routing (**Track 3A Local CC0 `.glb` First** for objects/products/vehicles/trophies/buildings/hardware and `--strict-csp`; **Track 1 Spline + Mandatory Browser Hold** for interactive motion/camera rigs using Strategy A local `.glb` export or Strategy B 1 dedicated undeleted `.splinecode` slot + loading poster; or **Track 2 Seam-Locked Canvas**) — **zero** CSS/SVG rectangles, flat hexagons, raw Three.js primitives with floating labels, or unreplaced `.splinecode` placeholders. **Never rely on `canvas.toDataURL()` or `gl.readPixels()` on WebGL** (cleared after compositing without `preserveDrawingBuffer: true`); prove real 3D rendering via `verifyReal3dRender()` in `scripts/dom-audit-probe.mjs` (see [antigravity-verification.md](antigravity-verification.md)): **(a) Network Asset Gate** (`page.on('response')` awaiting `Promise.allSettled(pending)` before listener detach, verifying `.splinecode`/`.glb`/`.gltf`/`.hdr` `status === 200 && byteLength > 1024`) + **(b) GPU Compositor Node Screenshot** (`await page.locator('spline-viewer, canvas[data-3d-stage]').first().screenshot()` with real color/alpha pixel variance `> 0`, recorded in `visual-evidence.json` under `r12-3d-compositor-node`), plus `canvas.width > 0 && canvas.height > 0`, `splineViewerAudit.issues.length === 0`, and `fake3dStageHits.length === 0`.
2. **R13 Zero Text-Over-Text & 3D HUD Overlap Gate (AUTO-VETO):** Run `scripts/dom-audit-probe.mjs` (`--print-dom-probe` / `runComputedDomAudit`, with Smart Anti-False-Positive Filter: ignoring inactive GSAP chapters `opacity < 0.08` / `visibility: hidden`, excluding `header`/`nav`/`[data-sticky-chrome]` during `window.scrollY > 0`, and requiring `> 2px` overlap in both width and height) asserting `hudTextOverlaps.length === 0` and `textOverTextOverlaps.length === 0`.
3. **Zero Boot Errors & Security:** `0` `console.error`, `0` `pageerror`, `0` HTTP `>= 400`, 100% URLs on Strict HTTPS Allowlist (or local-only under `--strict-csp`).
4. **Scroll-Hijack Immunity & ARIA A11y:** Wheel scroll over stage advances `window.scrollY > 0`; `role="region"`, `aria-label`, `aria-expanded`, Tab focus trap, `ESC` exit, and `aria-live="polite"` verified.
5. **Reversible Multi-Phone Loop & PLAN 4 Field-Proof:** `1440×900` → `440×956` (6.9") → `390×844` → `360×800` → `844×390` → `1440×900` with `0px` overflow, `stuckInvisible.length === 0`, `customScrollbar.ok === true`; report the exact live `.splinecode` URL (or CC0/Blender `.glb` file & source URL) in **PLAN 4 Field-Proof**.
