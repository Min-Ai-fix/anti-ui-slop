# Evidence for Visual Completion

Use this for an implemented or changed interface. Scope the checks to the requested work and supported product behavior. Do not invent a dark theme, device target, visible debug panel, or fake feature just to satisfy a checklist. A read-only source audit does not need manufactured screenshots.

These checks establish concrete behavior, reference fidelity, and reviewable evidence. An AI-authored rating, another agent's preference, or a passed-check count does not establish good taste. Run the applicable checks and corrections autonomously and deliver the result with its evidence.

## Define the Checks Before the Final Pass

Name the important states and sizes: the primary path, affected `loading`/`empty`/`error`/`recovery` states (exercised behind the scenes via real input, route interception, or non-visual test hooks — **never** via visible debug switcher panels in the UI), **Smart Vision Budget** captures at `0%`, `50%`, `100%` (**max 6–8 captures per round**) on Desktop (`1440×900`) and Mobile (**Flagship 6.9" `440×956`** + **Compact `360×800`**) paired with programmatic reversible-resize DOM sweeps (`1440 → 440 → 390 → 360 → 844×390 → 1440`), or native device classes and relevant keyboard/text-size/theme settings. For flows, include entry, exit, Back/dismissal, and preserved state. For motion, include entry, interruption, exit, and `prefers-reduced-motion`.

For forms, exercise **invalid input → correction → blur/submit**, then leave and revisit when supported. Check visible message, error styling, and accessible invalid state together: corrected input must not keep a stale error marker.

Capture the actual running result after fonts, images, and canvases settle (see [Live Browser Verification](antigravity-verification.md) and [Cinematic Motion Engine](cinematic-motion-engine.md) for Playwright MCP recipes). Reject blank, wrong-screen, half-loaded, or wrong-size captures.

## Save a Reviewable Receipt (`uizze.visual-evidence.v1`)

Keep a compact `visual-evidence.json` beside local captures (outside public product assets, e.g., inside a git-ignored `./artifacts/` folder). Record:
- Scope, platform (`web`, `ios`, or `android`), and affected source/style/asset files with real SHA-256 hashes;
- Comparison mode (`target` with separate target image hash, or `existing-system`);
- `requiredChecks` and matching `checks` with actual environment (`browser`, `simulator`, or `device`), viewport dimensions, state, observed behavior, saved PNG/JPEG/WebP/MP4/WebM paths and hashes, and `steps` for `interaction`/`motion` checks;
- `unresolved` array (any unresolved issue prevents a pass; never delete a blocked check to fake a pass).

### Standardized Recommended Check IDs (v6.2.0 — Compatible with Unchanged `uizze.visual-evidence.v1`)

Use these standardized `requiredChecks` / `checks` IDs whenever the corresponding gate applies (100% compatible with the unchanged `uizze.visual-evidence.v1` schema):

| Check ID | `kind` | Required Artifact & Observed Proof |
| --- | --- | --- |
| `r12-3d-compositor-node` | `visual` | Playwright GPU compositor node screenshot of `spline-viewer, canvas[data-3d-stage]` proving `verifyReal3dRender().pass === true` (Network Asset Gate `.splinecode`/`.glb`/`.gltf`/`.hdr` `status 200 && byteLength > 1024` + pixel variance `> 0`) |
| `a11y-zoom-200` | `visual` | Browser Zoom `200%` / `320px` reflow capture proving `horizontalOverflowPx === 0`, `clippedElements.length === 0`, and `textOverTextOverlaps.length === 0` ([modern-web-and-a11y-deep-audit.md](modern-web-and-a11y-deep-audit.md)) |
| `a11y-keyboard-tree` | `interaction` | Exercised keyboard-only traversal (`Tab`/`Shift+Tab`/`Escape`/focus trap) + Accessibility Tree (`browser_snapshot` + `scripts/dom-audit-probe.mjs` `a11yTreeSummary`) + `forced-colors: active` check with explicit `steps` |

### Automate Hashing with `scripts/build-visual-evidence.mjs`

Never hand-compute or fabricate SHA-256 digests. Generate or update the receipt with the bundled portable helper (resolving `<SKILL_DIR>` first, or `node scripts/build-visual-evidence.mjs` from the skill root):

```sh
node "<SKILL_DIR>/scripts/build-visual-evidence.mjs" \
  --out ./artifacts/visual-evidence.json \
  --scope "Checkout error-state spacing + Zoom 200% & keyboard tree" \
  --platform web \
  --comparison existing-system \
  --source ./src/checkout.tsx \
  --check "a11y-zoom-200|visual|640x400|Chromium|200% zoom reflow|0px overflow, 0 clipped text, 0 overlaps|./artifacts/zoom-200.png" \
  --check "a11y-keyboard-tree|interaction|1440x900|Chromium|Keyboard walk + dialog Escape + forced-colors|Skip link first, 0 unlabeledIconButtons, 0 headingSkips, hasForcedColorsSafeFocus true|./artifacts/keyboard-focus.png|Tab through primary controls;Open dialog and press Escape;Inspect browser_snapshot & forced-colors"
```

Run `node "<SKILL_DIR>/scripts/build-visual-evidence.mjs" --help` for `--target`, `--unresolved`, `--status`, and `interaction`/`motion` step syntax.

## Verify Receipt Integrity

Always validate the generated receipt with the official verifier:

```sh
node "<SKILL_DIR>/scripts/verify-visual-evidence.mjs" ./artifacts/visual-evidence.json
```

It checks local files only (no network, no installs). It rejects missing/stale files, hash mismatches, incomplete checks, unresolved issues, invalid media headers (verifying PNG/JPEG/WebP images and MP4/MOV QuickTime `ftyp`/`wide`/`moov`/`mdat` or WebM/MKV videos), target-image reuse (blocked by both `realpathSync` **and** `file.sha256 === receipt.target.sha256`), browser evidence for native platforms, and motion claims backed only by stills.

Later source/style/asset edits invalidate earlier captures — re-render, reinspect, and rebuild the receipt rather than merely updating hashes. Link the receipt and captures in your handoff and keep blocked or unavailable checks explicit.
