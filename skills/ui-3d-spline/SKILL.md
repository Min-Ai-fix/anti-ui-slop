---
name: ui-3d-spline
description: >-
  Dedicated Real-3D & Spline stage engineering skill (v8.0.0-open-source).
  Activate EXCLUSIVELY when the user explicitly requests an interactive 3D
  website, Spline Viewer (`<spline-viewer>`), cinematic 3D scroll choreography,
  or an exploded-view 3D product scrubber — never load for standard 2D sites.
  Enforces hard bans on Khronos demo models (`DamagedHelmet.glb`), visible 3D
  debug UI (`tris`, `PBR Maps`), Fake 3D (`R12`), and lazy 2x2 hero boxes,
  with strict 2-mode routing (Spline Mandatory Browser Hold vs. Subject-Matched
  Real `.glb`) plus Network + GPU Compositor render proof.
license: Apache-2.0
metadata:
  version: "8.0.0-open-source"
  suite: "anti-ui-slop Modular Zero-Shortcut Suite"
  tags: "3d-web, spline-viewer, spline-mandatory-hold, spline-6-file-guard, glb, poly-pizza, sketchfab, blender-mcp, zero-khronos-demo, zero-fake-3d, r12-compositor-proof"
---

# UI 3D & Spline Stage v8.0.0 — Zero-Shortcut Real 3D Engineering

Ship production interactive 3D hero stages, Spline Viewer scenes, and scroll-scrubbed product showcases with **genuine domain-matched 3D assets**, full-bleed editorial framing, and cryptographic/compositor render proof.

### Portable `<ANTI_UI_SLOP_DIR>` & `<SHARED_SCRIPTS>` Resolution
Resolve `<ANTI_UI_SLOP_DIR>` in priority order (zero hardcoded absolute paths):
1. `../anti-ui-slop` *(sibling install under `skills/`)*
2. `../..` *(standalone Git repository layout)*
3. `<SKILLS_ROOT>/anti-ui-slop` *(or `./.agent/skills/anti-ui-slop`, `./.gemini/skills/anti-ui-slop`, `~/.gemini/config/skills/anti-ui-slop`)*

Set `<SHARED_SCRIPTS>` = `<ANTI_UI_SLOP_DIR>/scripts` and load `<ANTI_UI_SLOP_DIR>/references/plan-c-3d-iframe-stage.md` for production WebGL/Spline/Canvas bridge code and scroll-physics formulas.

---

## 1. HARD BAN — Immediate Auto-Veto (Zero Exceptions)
1. **100% Ban on Generic Demo 3D Models (`demo-3d-placeholder-asset`):** Never load `DamagedHelmet`, `FlightHelmet`, `Duck.glb`, `Avocado.glb`, `Lantern.glb`, `BoomBox.glb`, `BoxTextured`, `KhronosGroup/glTF-Sample-Assets` (excluded from the 11-domain allowlist), or any unrelated 3D model renamed as a stand-in.
2. **100% Ban on Visible 3D Technical/Debug UI (`visible-3d-debug-ui`):** Never display triangle counts (`tris`), `PBR Maps`, `Albedo · Normal · MetalRough`, `STUDIO PBR`, `KHRONOS GLTF 2.0`, hero `CC-BY 4.0` eyebrows (place legal CC-BY credits strictly in `<footer>` / `NOTICE`), or studio light/camera button clusters (`Gold Key`, `Winterfest`, `Neutral`, `Wireframe`, `Normals`, `Bounding Box`, `Close-Up` + `Profile` + `Reset View`). Expose **only** clean user controls: `Inspect 3D` / `Exit 3D (ESC)` plus `Reset View` visible **only while Inspect mode is active**.
3. **100% Ban on Fake 3D (`R12`):** Zero CSS `preserve-3d` mock boxes, zero flat SVG hexagons/rectangles, zero unreplaced `.splinecode` placeholders, and zero hand-sculpted Three.js primitives (`Box`/`Cylinder`/`Sphere`/`Cone`/`Torus`).
4. **100% Ban on Lazy Hero Box (`lazy-ai-hero-slop`):** Never lock a 3D canvas inside a grey box beside a 2×2 stat-card grid and a `GLOBAL ... INTELLIGENCE` / `COMMAND CENTER` eyebrow. Use real full-bleed compositions (*Depth-Sandwich full-bleed*, *Split-Screen 3D + Road Track*, or *Macro Scroll Camera* — see `<ANTI_UI_SLOP_DIR>/references/plan-c-3d-iframe-stage.md`).

---

## 2. MANDATORY 2-MODE SELECTION (Zero Silent Deviations)

| User Intent / Constraint | Mandatory Mode | Login / Asset Policy |
| --- | --- | --- |
| **Spline Viewer, interactive animations, camera/physics rigs** | **MODE A — Spline** | **Mandatory Browser Hold** on `app.spline.design` + 6-file free-limit guard |
| **Specific physical object/product**, `--strict-csp`, or user declines Spline login | **MODE B — Real `.glb`** | Subject-matched CC0/CC-BY `.glb` or Blender MCP + **Hard Anti-Substitution Stop** |
| **Exploded-view / continuous scroll frame scrubber** | **MODE C — Track 2 Canvas** | Seam-locked `16:9` Desktop + native `9:16` Mobile chain (no `16:9` crop) |

### MODE A — Spline Viewer & Interactive Animations (`https://app.spline.design`)
1. **Mandatory Browser Hold (Zero Premature `browser_close`):** Open `https://app.spline.design` in Playwright MCP and **keep the browser window OPEN**. If an auth wall appears, pause and invite the user to sign in inside the local window, explicitly reassuring them that **no password is ever read, saved, or sent to the AI model**.
2. **Dual Exploration & Transparent `Remix`:** Once logged in, explore **`Community`** (priority) + **`Templates → Motion`**, click **`Remix`**, and set `BG Color` transparent for Depth-Sandwich layering. Prefer local NPM `import '@splinetool/viewer'`; if `Logo: Off` triggers a paid Super/Pro modal, dismiss it and rely on runtime Shadow-DOM `#logo` removal.
3. **6-File Free-Limit Protection (Choose Explicitly):**
   - **Strategy A *(Preferred — Permanent Local Independence)*:** Export local `.glb` via **`Export → 3D Format → GLTF / GLB`**, bundle in `public/models/`, render via `initStudioPbrStage()`, and **only after** verifying the local `.glb` + obtaining user consent delete the temporary `My files` slot on Spline.
   - **Strategy B *(Active Cloud `.splinecode`)*:** Keep **1 dedicated active cloud `.splinecode` slot undeleted** (deleting breaks the live URL!), mount `<spline-viewer events-target="local">` (switched only while Inspect 3D is active), and display an instant `#stage-3d-poster` placeholder until `load-complete`.

### MODE B — Subject-Matched Real `.glb` (Poly Pizza / Sketchfab / Blender MCP)
1. Search **Poly Pizza**, **Kenney**, **Quaternius**, **NASA**, **Smithsonian**, or **Sketchfab (`Downloadable + CC0/CC-BY`)** for a model **matching the exact requested subject**, validating remote URLs against the 11-domain allowlist:
   ```sh
   node "<SHARED_SCRIPTS>/search-uizze.mjs" --check-url "<asset-https-url>" [--strict-csp]
   ```
   Or rig, decimate, center pivots, and export PBR `.glb` locally via **Blender MCP**.
2. **Anti-Substitution Rule (Hard Stop):** If no free `.glb` matches the real requested subject, **STOP and ask the user** (proposing **Blender MCP**, **Mode A Spline Remix**, or **Mode C Keyframe Canvas**) — **NEVER** download an unrelated asset and rename it!

---

## 3. MODE C — Track 2 Seam-Locked Video / Keyframe Canvas
For exploded-view or continuous scroll scrubbers, follow `<ANTI_UI_SLOP_DIR>/references/plan-c-3d-iframe-stage.md` Section 6: lock camera seams across segments and supply a native **`9:16` vertical mobile frame chain** alongside **`16:9` Desktop** (never center-crop `16:9` video on phones).

---

## 4. Mandatory 3D UX, Accessibility & Verification Gate
1. **Scroll Safety & 3D ARIA:** Default stage wrappers to `pointer-events: none` (scroll pass-through), `role="region"`, `aria-label`, `aria-expanded` on `Inspect 3D`, keyboard ARIA focus trap + instant `ESC` exit + `aria-live="polite"`, lateral-margin `[data-3d-label]` (zero center overlap), and 3-tier scaling (`dpr <= 2`, mobile-lite below `768px`, static poster under `prefers-reduced-motion`).
2. **Static Finish Gate (`0` Blocking Errors):**
   ```sh
   node "<SHARED_SCRIPTS>/count-finish.mjs" --require-scrollbar [--strict-csp] <changed files or dirs>
   ```
   Assert `0` `demo-3d-placeholder-asset`, `0` `visible-3d-debug-ui`, and `0` R12 fake-3D errors.
3. **Runtime R12 & R13 Proof (`scripts/dom-audit-probe.mjs`):**
   ```sh
   node "<SHARED_SCRIPTS>/dom-audit-probe.mjs" --print-dom-probe
   node "<SHARED_SCRIPTS>/dom-audit-probe.mjs" --print-r12-probe
   ```
   Run `verifyReal3dRender(page)` (Network Asset Gate `.glb`/`.splinecode` HTTP `200`, `byteLength > 1024` + Playwright GPU Compositor node screenshot `variance > 0` — never `canvas.toDataURL()`/`gl.readPixels()`) and `--print-dom-probe` (`0` R13 `hudTextOverlaps` / `textOverTextOverlaps`).
4. **Mandatory Delivery Field-Proof:**
   - **Selected Mode:** Mode A (Spline Strategy A local `.glb` vs. Strategy B active `.splinecode`), Mode B (subject-matched `.glb`), or Mode C (Track 2 seam-locked canvas);
   - **Exact 3D Asset Source:** real `.splinecode` URL or local `.glb` path + CC0/CC-BY source URL (or Blender MCP export note);
   - **Verification Proof:** `count-finish.mjs` `0` errors (`demo-3d-placeholder-asset` / `visible-3d-debug-ui` / R12) + HTTP `200` + GPU compositor `variance > 0` + `0` R13 HUD/text overlaps.
