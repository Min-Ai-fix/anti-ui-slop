# Mobile controls and forms (iOS SwiftUI & Android Jetpack Compose / Material 3)

Use this when implementing native inputs, menus, sheets or navigation. Preserve the existing **SwiftUI, UIKit, Jetpack Compose (Material 3), Android Views, React Native or Flutter** framework and its installed versions. Prefer its native controls or established wrappers; this playbook does not require a new package. For mobile web, use semantic browser controls and browser navigation rather than imitating an OS inside a page.

Adapted from Appllama's MIT-licensed native-controls.md and design skill; immutable sources are in MANIFEST.json and attribution in NOTICE.

## Choose the control by the task

| Task | Starting point (iOS SwiftUI / Android Jetpack Compose M3) |
| --- | --- |
| Binary preference | Native switch with a persistent label (`Toggle` / M3 `Switch`) |
| A few mutually exclusive choices | Segmented control or platform equivalent (SwiftUI `.pickerStyle(.segmented)` / Compose M3 `SingleChoiceSegmentedButtonRow`) |
| Approximate value within a range | Slider with an accessible value (`Slider` / M3 `Slider` + `semantics`); offer precise entry when needed |
| Date or time | Platform picker with locale, calendar and time-zone semantics (`DatePicker` / M3 `DatePicker` & `TimePicker`) |
| Actions on one item | Menu anchored to that item (`Menu` / `.contextMenu` / Compose M3 `DropdownMenu`); use destructive roles and confirmation or undo appropriate to the consequence |
| A bounded task | Native sheet with content-driven or standard detents (`.sheet` + `.presentationDetents` / Compose M3 `ModalBottomSheet`) |
| Search | Existing navigation/search control with clear, cancel and empty-result behavior (`.searchable` / M3 `SearchBar`) |
| Refresh | Platform refresh control in the scroll container (`.refreshable` / M3 `PullToRefreshBox`) |
| External web content | Existing system-browser integration (`SFSafariViewController` / Android Custom Tabs), preserving the return path |

A custom control must justify its deviation and retain the platform's accessibility value, role, keyboard/assistive activation (**VoiceOver** labels/traits on iOS; **TalkBack** `Modifier.semantics` on Android), minimum touch target (**`44×44pt` iOS / `48×48dp` Android**), focus, disabled state and feedback. Use the product's icon family (SF Symbols / Material Symbols or bespoke `ImageVector`) and semantic colors; haptics (`.sensoryFeedback` / `LocalHapticFeedback`) supplement visible feedback and fire once per meaningful action.

## Forms must survive the keyboard

- Keep labels visible after entry. Set the correct input purpose, keyboard, autofill and secure-entry behavior; do not disable paste or password-manager support to achieve a visual effect.
- Chain Next through fields and make the last Return action explicit. Keep the focused field, its validation and the relevant action reachable while the keyboard is present.
- Validate on submit or blur when appropriate. Preserve entered values on failure, connect the error to the field, and revalidate a previously reported error as it is corrected. Do not interrupt ordinary typing with a new error on every character.
- Test long values, pasted values, larger text (Dynamic Type XXL / Android `Font Scale 1.3f`), keyboard appearance and dismissal. Use the framework's keyboard/safe-area mechanisms (`safeAreaInset` on iOS; `enableEdgeToEdge()`, `WindowInsets.safeDrawing`, `Modifier.imePadding()`, and `KeyboardOptions(imeAction = ImeAction.Next/Done)` on Android Compose), not a guessed keyboard height or animation delay.
- Restore focus sensibly after closing a picker or sheet. Pending, disabled and failed submission states must remain understandable with a screen reader (VoiceOver / TalkBack).

## Sheets and navigation retain context

Use the sheet implementation's supported scroll integration (`.sheet` / Compose `ModalBottomSheet` + `rememberModalBottomSheetState`) so scrolling and dragging hand off correctly. Check every relevant detent with the keyboard open (`imePadding()`). Keep dismissal and Back (**edge-swipe back** on iOS, **Predictive Back** on Android) predictable, preserve drafts that matter, and make a cancelled dismissal settle cleanly. Do not apply tap-outside dismissal to a task that would silently lose important work.

Tabs represent peer destinations (`TabView` / `NavigationBar` in Compact `360dp–440dp`, promoting to `NavigationSplitView` / `NavigationRail` on Medium/Expanded Foldable/Tablet); stacks represent drill-down. A multi-step modal needs its own coherent navigation context. Preserve system Back and interactive gestures where valid; after an irreversible completion, prevent returning to a stale submission step. Follow existing deep-link/auth rules rather than declaring every internal step publicly reachable. Verify multi-context `@Preview` (`360dp`, `440dp`, Foldable, `1.3f`) and `#Preview` suites before emulator/simulator runs.

Use [anti-slop craft](anti-slop-craft.md) for motion purpose and continuity, [state and performance](mobile-state-performance.md) for pending/recovery behavior, and [native verification](native-verification.md) to test the actual flow. A screenshot of a switch does not verify a working switch.
