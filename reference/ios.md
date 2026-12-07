# Native iOS (SwiftUI) & Native Android (Jetpack Compose / Material 3) Interfaces

Follow the product's existing native conventions first, then **Apple Human Interface Guidelines** (iOS/iPadOS/visionOS) and **Material Design 3 / Android Design Guidelines** (Jetpack Compose). A native interface should feel predictable and platform-authentic before it feels distinctive. Native platform idioms — including SwiftUI `Capsule()` and Material 3 `CircleShape`/`FilterChip` — are automatically unlocked via `--allow-pills`.

## Choose a native visual target

Follow the [Uizze image-first → 1:1 policy](../references/uizze-image-to-ui.md). Read the real task, existing screens/components, assets and data/auth contracts before choosing a direction. Reuse and inspect a supplied/approved image instead of regenerating it or reopening settled direction. For new visual work or an approved redesign, use an available authorized image tool before writing UI code to make a straight-on, realistic native screen with real copy, controls and the product's visual language—not a tilted device mockup or web UI in a phone frame.

Inspect and correct unreadable labels, false capabilities, impossible controls and unsafe layouts before implementation. Save the stable target and actual pixel dimensions, device class, orientation, scale, safe areas, content viewport and system chrome. Avoid duplicate status/navigation chrome. A scoped refinement can use an incumbent capture plus approved changes; generate a constrained proposal only when needed and available. Audits, backend work and small technical fixes need no new concept image. Without image generation, use a supplied image or disclose the limitation and follow existing conventions; ground exclusively with the 100% free open-source stack (`scripts/search-uizze.mjs`, `scripts/design-intel.mjs`, Playwright MCP, and optional free local Figma/Blender/REA MCP) — never install a commercial or paywalled provider.

## Structure and controls (iOS & Android Parity)

- **Navigation hierarchy:**
  - *iOS (SwiftUI/UIKit):* `NavigationStack` with collapsible Large Titles for drill-down, `TabView` / `NavigationSplitView` for top-level destinations, `.sheet` + `.presentationDetents([.medium, .large])` for self-contained tasks; preserve the **edge-swipe back gesture** and `safeAreaInset` (restrict `.ignoresSafeArea()` strictly to background fills/media).
  - *Android (Jetpack Compose / Material 3):* Call `enableEdgeToEdge()` and bind `WindowInsets.safeDrawing` / `systemBars` / `displayCutout` + `Modifier.imePadding()` (zero hardcoded status-bar or notch `dp`). Adapt across **Window Size Classes**: `Compact` (`360dp`–`440dp` 6.9" flagship) uses `NavigationBar` + `ModalBottomSheet`; `Medium`/`Expanded` (Foldable/Tablet) promotes cleanly to `NavigationRail` + List-Detail. Preserve **Predictive Back** everywhere.
- **Native controls & tokens:** Prefer native controls, materials, menus, alerts, sheets, pickers (`SingleChoiceSegmentedButtonRow`, `ModalBottomSheet`, `LazyColumn`, `PullToRefreshBox` on Compose M3; `Picker`, `.sheet`, `List`, `.refreshable` on SwiftUI), and `Theme.kt`/`Color.kt`/`Type.kt` (`MaterialTheme`) unless the product already has a coherent custom system.
- **Ergonomics & Accessibility:** Enforce minimum touch targets of **`44×44pt` on iOS** and **`48×48dp` on Android**, scalable typography (**Dynamic Type XXL** on iOS; **`Font Scale 1.3f`+ (`sp`)** on Android), explicit screen-reader semantics (**VoiceOver** labels/traits on iOS; **TalkBack** `Modifier.semantics` `contentDescription`, `stateDescription`, `heading()`, `role` on Android), and logical focus order.
- **System adaptation:** Account for the keyboard (`imePadding()` / `safeAreaInset`), long content, Dynamic Type / Font Scale `1.3f`, Reduce Motion / animator duration scale, Light/Dark mode (plus Dynamic Color where supported), and hardware insets.

## Implement the target with native behavior

At the recorded device configuration, match layout/proportions, typography, text wrapping, spacing, colors, icons and crops. Use real native components and working controls (`LazyColumn`, `ModalBottomSheet`, `SingleChoiceSegmentedButtonRow`, `NavigationStack`, `List`), never a flattened screenshot. Preserve real navigation, data/auth/backend contracts, gestures and accessibility. A picture does not specify unseen interactions or authorize new capabilities. Resolve conflicts with safe areas / `WindowInsets.safeDrawing`, Dynamic Type / Font Scale `1.3f`, contrast or usable targets explicitly rather than copying an unsafe target or silently redesigning it. Identify missing fonts/assets and rights limitations; do not substitute and claim exact fidelity. Then adapt to other requested device classes and states without changing the visual identity.

## States

Include the states the task requires: loading (Skeleton Shimmer), empty, error, success, permission denied, offline, disabled, and recovery where applicable. Wire native feedback (`LocalHapticFeedback` on Android, `.sensoryFeedback` on iOS, Swipe-to-Undo) immediately and never depend on color alone.

## Render, compare and verify

When a simulator, Android Emulator, or runnable device build is available, capture the intended screen/state at the saved target dimensions and recorded device/scale/chrome configuration after fonts/images load and motion settles. Ship multi-context preview suites alongside the implementation:
- *Android Compose `@Preview` matrix:* Compact `360dp`, Flagship 6.9" `440dp`, Medium/Foldable (`768dp`), `fontScale = 1.3f`, Light & Dark, `showSystemUi = true`.
- *iOS SwiftUI `#Preview` matrix:* Light/Dark, Dynamic Type XXL, 6.9" Pro Max, Compact/Expanded.

Compare side by side or with an overlay, including full context and detail crops. Fix layout/proportions first, then typography, spacing, colors and assets; recapture and compare after corrections. For refinement, also check unchanged areas against the incumbent baseline.

Inspect relevant device classes and exercise navigation, edge-swipe back / Predictive Back, keyboard (`imePadding()`), controls, VoiceOver / TalkBack semantics, Dynamic Type / Font Scale `1.3f`, and Reduce Motion. Fix observable clipping, overlap, unsafe-area violations, unreadable text or inaccessible controls, and recheck affected states. A matched still does not verify native interaction or physical-device performance.

Report the target and dimensions, simulator/emulator/device configuration, comparison method, states and interactions actually checked, missing assets and remaining mismatches. Claim 1:1 only with a real target and inspected same-size native render with no unresolved visible mismatch in the claimed scope; a browser preview is not native evidence. If the environment cannot run or compare the UI, disclose that visual/device verification remains incomplete instead of requiring unavailable tooling or claiming a pass.

For an explicit Uizze Overdrive request, combine this guidance with [Overdrive](overdrive.md). Use native continuity (`spring()`, Shared Element Transitions) and responsive feedback, not web-only effects or novelty that interferes with platform navigation. Respect Reduce Motion / animator duration scale and preserve an equally usable non-animated path.
