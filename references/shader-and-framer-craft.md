# Zero-Dependency WebGL Shaders, Motion (`motion/react`) & Interactive 3D Hero Craft (v8.0.0)

Load this on-demand playbook from `SKILL.md` whenever building **GPU-accelerated shader backdrops**, **Motion (`motion/react`) interactive choreographies**, **Scrolltide-class cinematic heroes**, or adapting **free open-source React/Tailwind/3D hero components** (e.g., from `21st.dev`, *Motion Primitives*, *React Bits*, *Codrops*) into a Studio-Grade, zero-slop architecture.

---

## 1. Zero-Dependency Raw WebGL Shader Stage (~2KB vs. 15MB Video)

Why waste 15MB on looping hero MP4s when a **~2KB single-file raw WebGL fragment shader** runs natively at 60fps on the GPU, never clips/pixelates at 4K, eliminates 8-bit color banding with fine film grain, and **automatically pauses off-screen via `IntersectionObserver`**?

### Production `mountShaderStage()` Pattern (Zero Packages, Smooth Delta Resume, Context Restore, Forced-Colors Safe)

Always pair decorative background shaders with a Forced-Colors / High-Contrast CSS guard so Windows High Contrast Mode and `prefers-contrast: more` disable purely decorative GPU backdrops cleanly:

```css
@media (forced-colors: active), (prefers-contrast: more) {
  canvas[data-decorative-shader] { display: none !important; }
}
```

```js
/**
 * Zero-dependency WebGL fragment shader stage.
 * - Disables purely decorative shaders under (forced-colors: active) or (prefers-contrast: more)
 * - Clamps dpr <= 2 for mobile battery/FPS safety
 * - Auto-pauses rAF off-screen (IntersectionObserver) with continuous delta accumulation (zero time jump on re-entry)
 * - Freezes cleanly on frame 0 under prefers-reduced-motion: reduce
 * - Handles ResizeObserver + webglcontextlost + webglcontextrestored + full GPU cleanup
 */
export function mountShaderStage(canvas, fragmentSource, uniformsInit = {}) {
  const highContrastOrForced = window.matchMedia('(forced-colors: active), (prefers-contrast: more)').matches;
  if (highContrastOrForced) {
    canvas.style.display = 'none';
    return () => {};
  }

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return () => {};

  const vertexSource = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  let vs = null;
  let fs = null;
  let prog = null;
  let buf = null;
  let uRes = null;
  let uTime = null;
  let uMouse = null;
  let uScroll = null;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${msg}`);
    }
    return shader;
  };

  const initGpuResources = () => {
    vs = compile(gl.VERTEX_SHADER, vertexSource);
    fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
    }
    gl.useProgram(prog);

    // Full-screen triangle (faster than 2-triangle quad, zero diagonal seam)
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    uRes = gl.getUniformLocation(prog, 'u_res');
    uTime = gl.getUniformLocation(prog, 'u_time');
    uMouse = gl.getUniformLocation(prog, 'u_mouse');
    uScroll = gl.getUniformLocation(prog, 'u_scroll');

    for (const [key, val] of Object.entries(uniformsInit)) {
      const loc = gl.getUniformLocation(prog, key);
      if (!loc) continue;
      if (Array.isArray(val) && val.length === 3) gl.uniform3fv(loc, val);
      else if (Array.isArray(val) && val.length === 2) gl.uniform2fv(loc, val);
      else gl.uniform1f(loc, Number(val));
    }
  };

  initGpuResources();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let rafId = 0;
  let visible = true;
  let elapsedSec = 0;
  let lastNow = null;

  const resize = () => {
    if (gl.isContextLost()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
    if (reduced) draw(elapsedSec);
  };

  const draw = (timeSec) => {
    if (gl.isContextLost()) return;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    if (uTime) gl.uniform1f(uTime, timeSec);
    if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
    if (uScroll) {
      const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      gl.uniform1f(uScroll, Math.min(1, Math.max(0, window.scrollY / maxY)));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => {
    if (!visible || reduced || gl.isContextLost()) {
      rafId = 0;
      lastNow = null;
      return;
    }
    if (lastNow !== null) {
      elapsedSec += Math.min(0.1, Math.max(0, (now - lastNow) * 0.001));
    }
    lastNow = now;
    draw(elapsedSec);
    rafId = requestAnimationFrame(loop);
  };

  const onPointerMove = (e) => {
    mouse.tx = e.clientX / Math.max(1, window.innerWidth);
    mouse.ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible && !reduced && !rafId && !gl.isContextLost()) {
        // Keep elapsedSec intact and reset only lastNow so re-entering viewport has zero visual jump
        lastNow = null;
        rafId = requestAnimationFrame(loop);
      } else if (!visible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastNow = null;
      }
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onContextLost = (e) => {
    e.preventDefault();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    lastNow = null;
  };
  const onContextRestored = () => {
    initGpuResources();
    resize();
    draw(elapsedSec);
    if (visible && !reduced && !rafId) {
      lastNow = null;
      rafId = requestAnimationFrame(loop);
    }
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  resize();
  draw(elapsedSec);
  if (!reduced) rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    if (finePointer) window.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    if (!gl.isContextLost()) {
      if (buf) gl.deleteBuffer(buf);
      if (prog) gl.deleteProgram(prog);
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }
  };
}
```

### Curated GLSL Fragment Shader Archetypes (Adapt Palette Uniforms to Design Contract)

1. **Atmospheric Film-Grain Nebula** *(Obsidian + Warm/Cool Dual-Light Studio Field — zero 8-bit color banding):*
```glsl
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_colorA; // e.g. [0.76, 0.42, 0.20]
uniform vec3 u_colorB; // e.g. [0.12, 0.30, 0.48]
uniform vec3 u_base;   // e.g. [0.03, 0.035, 0.045]

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = uv * vec2(u_res.x / u_res.y, 1.0);
  float t = u_time * 0.08;
  float warp = fbm(p * 1.4 + vec2(t, -t * 0.6));
  float n = fbm(p * 1.8 + warp * 1.15 + (u_mouse - 0.5) * 0.25);
  float warmMask = smoothstep(0.85, 0.10, uv.x + (n - 0.5) * 0.35);
  float coolMask = smoothstep(0.15, 0.90, uv.x - (n - 0.5) * 0.35);
  vec3 col = u_base + u_colorA * warmMask * (0.45 + 0.55 * n) + u_colorB * coolMask * (0.40 + 0.60 * warp);
  float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.045;
  col *= smoothstep(1.25, 0.15, length(uv - 0.5));
  gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}
```

2. **Fluted / Reeded Chromatic Glass** *(Vertical optical flutes refracting warm/cool studio light with chromatic edge split):*
```glsl
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_base;

vec3 field(vec2 uv, float t) {
  float wave = sin(uv.x * 3.1 + t * 0.35) * 0.5 + 0.5;
  float glowA = exp(-length(uv - vec2(0.28 + 0.08 * sin(t * 0.3), 0.52)) * 2.8);
  float glowB = exp(-length(uv - vec2(0.72 + 0.08 * cos(t * 0.25), 0.48)) * 2.8);
  return u_base + u_colorA * glowA * (0.8 + 0.3 * wave) + u_colorB * glowB;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float flutes = 26.0;
  float cell = fract(uv.x * flutes) - 0.5;
  float bend = sin(cell * 3.14159) * 0.022;
  float r = field(vec2(uv.x + bend * 1.15, uv.y), u_time).r;
  float g = field(vec2(uv.x + bend * 1.00, uv.y), u_time).g;
  float b = field(vec2(uv.x + bend * 0.85, uv.y), u_time).b;
  float ribSpecular = pow(max(0.0, 1.0 - abs(cell) * 2.4), 3.0) * 0.08;
  gl_FragColor = vec4(clamp(vec3(r, g, b) + ribSpecular, 0.0, 1.0), 1.0);
}
```

3. **Additional Shader Modes** (discover exact uniform/budget guidance via `node "<SKILL_DIR>/scripts/design-intel.mjs" "<mood>" --domain shader`):
   - **Liquid Mercury Chrome:** Curl-noise normal map sampled against a sharp 2-band studio softbox horizon.
   - **Spectral Eclipse & God Rays:** Signed-distance black disc + angular noise light shafts + thin-film corona.
   - **Topographic Contour Field:** Quantized FBM heightfield using `fract(h * 12.0)` + `fwidth()` anti-aliased 1px isolines.
   - **Ordered Bayer Dither / Halftone:** 4×4 Bayer threshold matrix over smooth drifting luminance.
   - **Refractive Water Caustics:** Dual-layer trigonometric/Voronoi caustic interference in deep teal/obsidian.

> **Optical Contrast Rule:** Always verify foreground text over live shaders with a calibrated edge/bottom scrim or dark/light ink contrast `>= 4.5:1` (`>= 3:1` large display) in **PLAN 3** Playwright screenshots. Set `pointer-events: none` on background shader `<canvas>` elements.

---

## 2. Motion (`motion/react`) Studio Choreography Playbook

When building React / Next.js apps with **Motion**, import **exclusively from `motion/react`** (`npm i motion`; **never** mix legacy `framer-motion` imports with `motion/react` in the same app, which duplicates the runtime and breaks `<MotionConfig>` context propagation). Match motion ambition to the surface's **visitor mode**: *Persuade / Experience* earns one rehearsed focal sequence; *Operate / Read* stays fast, restrained, and focused on spatial continuity and immediate state feedback.

1. **Global Reduced-Motion Wrapper:** Wrap the application root in `<MotionConfig reducedMotion="user">` and branch scroll-linked spatial transforms via `useReducedMotion()` so `prefers-reduced-motion: reduce` collapses travel/parallax cleanly to instant opacity/state changes.
2. **Calibrated Spring Physics Vocabulary (Zero Rubber-Ball Wobble):**
   - **Tactile control / active tab:** `{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }`
   - **Architectural / shared `layoutId`:** `{ type: 'spring', stiffness: 320, damping: 32, mass: 0.8 }`
   - **Sheet / drawer settle:** `{ type: 'spring', visualDuration: 0.35, bounce: 0.08 }`
   - **Editorial timed reveal:** `ease: [0.22, 1, 0.36, 1]` (`0.45s–0.65s` entrances; `0.16s–0.22s` exits).
3. **Shared Element Transitions (`<LayoutGroup>` + `layoutId`) & `<AnimatePresence>`:**
   - Scope related morphing indicators or card-to-modal views inside `<LayoutGroup id="...">` with matching `layoutId`. Set `layout="position"` on text inside resizing containers so typography never stretches during FLIP scale interpolation.
   - Pass `initial={false}` on `<AnimatePresence>` to prevent redundant mount animations, and use `mode="popLayout"` for dynamic lists/filters so exiting items pop out of flow while siblings glide smoothly into place (`mode="wait"` strictly for sequential route/panel swaps):
   ```jsx
   import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
   import { useRef } from 'react';

   const ARCH_SPRING = { type: 'spring', stiffness: 320, damping: 32, mass: 0.8 };

   export function FilterableShowcase({ tabs, activeTab, onSelect, items }) {
     const trackRef = useRef(null);
     const reduced = useReducedMotion();
     const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start end', 'end start'] });
     const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.5 });
     const mediaY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [-24, 24]);

     return (
       <MotionConfig reducedMotion="user">
         <LayoutGroup id="showcase-tabs">
           <div role="tablist" className="tab-strip">
             {tabs.map((tab) => (
               <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} onClick={() => onSelect(tab.id)}>
                 <span>{tab.label}</span>
                 {activeTab === tab.id && (
                   <motion.span layoutId="active-tab-bar" className="tab-underline" transition={ARCH_SPRING} />
                 )}
               </button>
             ))}
           </div>

           <div ref={trackRef} className="showcase-grid">
             <AnimatePresence mode="popLayout" initial={false}>
               {items.map((item) => (
                 <motion.article
                   key={item.id}
                   layout
                   initial={{ opacity: 0, scale: 0.96 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.96 }}
                   transition={ARCH_SPRING}
                 >
                   <motion.div style={{ y: mediaY }} className="media-frame">{item.media}</motion.div>
                   <motion.h3 layout="position">{item.title}</motion.h3>
                 </motion.article>
               ))}
             </AnimatePresence>
           </div>
         </LayoutGroup>
       </MotionConfig>
     );
   }
   ```
4. **Scroll-Linked Depth Without Re-Renders:** Bind `useScroll` + `useTransform` (+ optional `useSpring`) directly to GPU-composited `style` props (`y`, `scale`, `opacity`, `clipPath`) — **never** read scroll progress into `useState`.
5. **Anti-Ghost `whileInView` Rule:** Always set `viewport={{ once: true, amount: 0.15 }}` on reveal blocks so fast scrolling or Playwright `20%`–`100%` sweeps never leave elements stuck at `opacity: 0`.
6. **Masked Editorial Line Reveal & Pointer Guard:** Wrap headline lines in `overflow-hidden` animating inner `motion.span` from `{ y: '105%' }` to `{ y: '0%' }` (`staggerChildren: 0.07`). Run pointer-driven `useMotionValue` tilt/magnetic hover strictly inside `@media (hover: hover) and (pointer: fine)` with `:active` feedback (`scale: 0.985`) on touch.

---

## 3. Open-Source Component Discovery & De-Slopping Protocol (`21st.dev`, React Bits, Motion Primitives)

When scouting **free open-source MIT React/Tailwind/3D/Shader hero components** in **PLAN 1** (e.g., via Playwright MCP on `https://21st.dev/community/components/s/hero`, `https://21st.dev/community/components/s/shader`, *Motion Primitives*, *React Bits*, *Codrops*):

1. **Extract the Engineering Mechanic, Never the Marketing Cliché:** Study the WebGL shader, Three.js particle field, Framer Motion scroll transform, or 3D tilt physics. Check the component's open-source license before reusing any code.
2. **Mandatory Architectural De-Slopping Pass (BEFORE Integrating in PLAN 3):**
   Many community registry components ship with AI-slop defaults baked in. **Strip and refactor EVERY ONE of these immediately:**
   - **Purge uncontracted pill shapes (`rounded-full` / `9999px`)** on buttons, top-bar CTAs, filter tabs, and status chips → replace with locked architectural radii (`0px`–`8px`) + crisp `1px` structural borders *(unless `--allow-pills` is contracted for Native Android M3, Native iOS/visionOS SwiftUI, playful consumer brands, or explicit user opt-in)*;
   - **Purge ALL AI micro-copy filler** (`"NEW"`, `"LIVE PREVIEW"`, `"// 01"`, `"v2.4 · ONLINE"`, fake badges floating above the H1);
   - **Purge default SaaS blue (`#2563EB`/`#3B82F6`) & generic purple/indigo glows** → re-skin 100% to the locked `design-intel.mjs` / Design Contract palette tokens;
   - **Verify Mobile Shield & Reduced Motion:** Enforce `100dvh`/`svh`, `overflow-x: clip`, `dpr <= 2`, `IntersectionObserver` off-screen pause, `prefers-reduced-motion`, and zero horizontal overflow on `440×956` (6.9"), `390×844`, and `360×800`.

---

## 4. Six Cinematic Hero & Scroll Storytelling Archetypes (Scrolltide / Awwwards Class)

Select one primary archetype in **PLAN 2** (pair with `references/cinematic-motion-engine.md` for Lenis + GSAP + HiDPI Canvas + Playwright Scroll-Audit):

| # | Archetype | Core Visual & Kinetic Architecture | Ideal Asset / Code Path |
| --- | --- | --- | --- |
| **1** | **Depth-Sandwich Hero** | *Z0* Live WebGL shader or seamless-loop frame canvas → *Z1* Massive display typography (`-0.03em`, `1.04–1.10` multilingual-safe leading; `0.95` only for short English headlines) → *Z2* Foreground 3D subject/cutout overlapping the letters → *Z3* Razor-clean header & lateral proof cards (zero center obstruction) | Path A (FFmpeg `.webp` loop) or Path B (`.glb`) + Zero-Dep Shader Backdrop |
| **2** | **Parallax + Self-Inking SVG Trajectory + Horizontal Reel** | 4–6 depth parallax planes → scroll-drawn SVG technical path (`stroke-dashoffset`) → pinned horizontal chapter reel driven smoothly by vertical scroll | Path C (Pure Code 2.5D + SVG Blueprint) |
| **3** | **Single-Camera Macro-to-Detail Scroll Zoom + Rewind** | One continuous scrubbed camera flight moving from establishing shot into 3 macro close-ups, each surfacing a single lateral architectural spec card, followed by fast rewind into catalog/CTA | Path A (Blender MCP / video sequence) or Path B (Three.js `CatmullRomCurve3`) |
| **4** | **Pinned Sequential Product-Assembly-on-Scroll** | Tall pinned stage where individual physical parts/layers drop, rotate, lock, or explode sequentially as scroll progresses, ending in the finished assembled artifact | Path A (frame-scrubbed assembly) or Path C (layered transparent cut-outs + GSAP ScrollTrigger) |
| **5** | **Cursor-Tracked Multi-Angle Filmed Frame Grid** | Subject photographed/rendered across an N-angle grid (e.g., 9–25 frames); pointer `clientX`/`clientY` selects the exact frame so the subject follows the viewer with zero heavy WebGL model weight (scroll-mapped on mobile) | Path A-Lite (single WebP sprite sheet or pre-decoded frame array `<400KB`) |
| **6** | **Elastic Pointer / Mesh-Warp Tactile Hero** | Spring-physics draggable/interactive centerpiece (`useSpring` or Canvas/SVG mesh displacement) that stretches, rebounds with damped physics, and updates state cleanly with zero layout shift | Path C (Framer Motion `useSpring` + SVG/Canvas 2D) |
