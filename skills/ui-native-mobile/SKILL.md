---
name: ui-native-mobile
description: >-
  Native mobile interface design & engineering skill (v8.0.0-open-source) for
  Android (Jetpack Compose / Material 3), iOS / iPadOS / visionOS (SwiftUI /
  UIKit / Apple HIG), Flutter, and React Native. Enforces the 8 Native Pillars
  (automatic `--allow-pills`, dynamic edge-to-edge insets & IME survival,
  Window Size Classes, 48dp/44pt targets, TalkBack/VoiceOver, Predictive/Edge
  Back, `@Preview`/`#Preview` suites) and routes directly to deep native playbooks.
license: Apache-2.0
metadata:
  version: "8.0.0-open-source"
  suite: "anti-ui-slop Modular Zero-Shortcut Suite"
  tags: "native-mobile, android, jetpack-compose, material-3, ios, swiftui, visionos, apple-hig, flutter, react-native, allow-pills, talkback, voiceover, predictive-back"
---

# UI Native Mobile v8.0.0 — Android Compose/M3 & iOS SwiftUI Parity

Build platform-authentic mobile apps that feel unmistakable on **Android (Jetpack Compose / Material 3)** and **iOS / visionOS (SwiftUI / Apple HIG)** before adding brand distinction. Never ship wrapped-website chrome or hardcoded device cutouts.

### Portable `<ANTI_UI_SLOP_DIR>` & `<SHARED_SCRIPTS>` Resolution
Resolve `<ANTI_UI_SLOP_DIR>` in priority order (zero hardcoded absolute paths):
1. `../anti-ui-slop` *(sibling install under `skills/`)*
2. `../..` *(standalone Git repository layout)*
3. `<SKILLS_ROOT>/anti-ui-slop` *(or `./.agent/skills/anti-ui-slop`, `./.gemini/skills/anti-ui-slop`, `~/.gemini/config/skills/anti-ui-slop`)*
Set `<SHARED_SCRIPTS>` = `<ANTI_UI_SLOP_DIR>/scripts`.

---

## The 8 Native Mobile Pillars (Equal Android & iOS Rigor)
1. **Native Platform First (`--allow-pills` Auto-Unlocked):** Respect platform geometry natively — M3 `CircleShape`, `FilterChip`, `NavigationBar` pill indicators, and SwiftUI `Capsule()` / Dynamic Island are automatically allowed (`count-finish.mjs` auto-unlocks `--allow-pills` on `.kt`, `.kts`, `.swift`).
2. **Dynamic Edge-to-Edge Insets & IME Survival:**
   - **Android:** Call `enableEdgeToEdge()`, bind `WindowInsets.safeDrawing` / `systemBars` / `displayCutout`, and apply `Modifier.imePadding()` so keyboards never bury inputs or CTAs.
   - **iOS:** Use `safeAreaInset` and restrict `.ignoresSafeArea()` exclusively to full-bleed backgrounds/media — zero hardcoded `44pt` or notch constants.
3. **Adaptive Window Size Classes & 6.9" Flagship Ergonomics:**
   - **Compact (`360dp`–`440dp` / 6.9" Flagship):** Bottom Navigation Bar + primary actions anchored inside the lower 42% one-hand thumb arc + `ModalBottomSheet` / `.sheet` detents (never cramped desktop modals).
   - **Medium / Expanded (Foldable & Tablet):** Promote automatically to `NavigationRail` / `NavigationSplitView` + List-Detail panes without losing scroll or form state.
4. **Idiomatic Android (Jetpack Compose / Material 3):** Structure clean `Theme.kt`, `Color.kt`, and `Type.kt` (`MaterialTheme`), `Scaffold`, `spring()` physics, Shared Element Transitions, `>= 48×48dp` touch targets, **TalkBack** semantics (`contentDescription`, `mergeDescendants`, `stateDescription`), **Predictive Back**, and a full `@Preview` suite (`Light`, `Dark`, `360dp`, `440dp` 6.9", Foldable, `fontScale = 1.3f`, `showSystemUi = true`).
5. **Idiomatic iOS / visionOS (SwiftUI / Apple HIG):** Use `NavigationStack` with collapsible Large Titles, `.sheet` + `.presentationDetents([.medium, .large])`, `.sensoryFeedback`, SF Symbols, `>= 44×44pt` touch targets, **VoiceOver** labels/traits/hints, **Dynamic Type (`XXL`)**, native Edge-Swipe Back, and multi-context `#Preview` blocks.
6. **Resilient Flows, Touch & List Performance:** Wire Pull-to-Refresh, Skeleton Shimmer (never lone spinners), Swipe-to-Undo, clean empty/error recovery, smooth typing without layout thrash, and stable keys on `LazyColumn` / `List`.
7. **Free Grounding & Perceptual Token Synthesis:** Ground with free UIZZE iOS/mobile Packs (`search-uizze.mjs --platform ios --packs --limit 15 --domain-keywords "<kw1,kw2,kw3>" --strict-domain`) + Material 3 / Apple Design Awards, then run:
   ```sh
   node "<SHARED_SCRIPTS>/design-intel.mjs" "<app domain>" --stack <android-compose|ios-swiftui> --lang <multi|it|de|fr|es|en>
   ```
   *(Or pass `--from-palette "<bg,surface,ink,muted,accent>"` when preserving exact brand/extracted colors.)*
8. **Simulator/Device Verification & Receipt:** Verify across Compact `360`, Flagship `440` (6.9"), Foldable/Tablet, Dark/Light, Font Scale `1.3f` / Dynamic Type XXL, IME open, and TalkBack/VoiceOver; emit a `simulator:`/`device:` SHA-256 receipt via `build-visual-evidence.mjs` + `verify-visual-evidence.mjs`.

---

## Android vs. iOS Quick Parity Reference
| Dimension | Android (Jetpack Compose / M3) | iOS / visionOS (SwiftUI / HIG) |
| --- | --- | --- |
| **Safe Areas & IME** | `enableEdgeToEdge()`, `WindowInsets.safeDrawing`, `Modifier.imePadding()` | `safeAreaInset`, `.ignoresSafeArea()` on fills/media only |
| **Navigation** | `Scaffold` + `NavigationBar` → `NavigationRail` + Predictive Back | `NavigationStack` + `TabView` / `NavigationSplitView` + Edge-Swipe Back |
| **Sheets & Motion** | `ModalBottomSheet`, `spring()`, Shared Element Transitions | `.sheet` + `.presentationDetents([.medium, .large])`, `.sensoryFeedback` |
| **A11y & Targets** | `>= 48×48dp`, TalkBack `semantics`, `fontScale = 1.3f` | `>= 44×44pt`, VoiceOver labels/traits, Dynamic Type `XXL` |
| **Previews** | `@Preview` Light/Dark/360dp/440dp/Foldable/`1.3f` | `#Preview` Light/Dark/6.9" Pro Max/Compact/Expanded/XXL |

### Static Check & Cryptographic Verification Commands
```sh
node "<SHARED_SCRIPTS>/count-finish.mjs" --allow-pills <changed .kt/.swift files>
node "<SHARED_SCRIPTS>/build-visual-evidence.mjs" --platform <android|ios> --out ./artifacts/visual-evidence.json ...
node "<SHARED_SCRIPTS>/verify-visual-evidence.mjs" ./artifacts/visual-evidence.json
```

---

## Direct Native Playbook Router *(Load Max 2 per Phase)*
| Native Task | Playbook under `<ANTI_UI_SLOP_DIR>/` |
| --- | --- |
| Android Compose/M3 & iOS SwiftUI core architecture & HIG/M3 parity | `reference/ios.md` |
| Native controls, touch ergonomics, pickers, sheets & navigation gestures | `reference/mobile-controls.md` |
| Data flows, error/offline recovery, typing latency & list scroll performance | `reference/mobile-state-performance.md` |
| Android Emulator / iOS Simulator capture & verification loop | `reference/native-verification.md` |
| Read-only technical audit of an existing native mobile codebase | `reference/audit.native.md` |
