---
"@punctul/core": minor
"shinui": patch
---

Remove thin preset components in favor of composition:

- `Banner` / `BannerDismiss` — use `Alert` with `AlertTitle`/`AlertDescription` and `Button`.
- `SplitButton` — compose `Button` + `DropdownMenu`.
- `TimePicker` — use `Input type="time"`.
- `TreeSelect` — flatten into `NativeSelect` or use `TreeView`/`Combobox`.
- `ReasoningPanel` / `ReasoningPanelInteractive` — compose native `<details>` + `StatusIndicator` or use `Accordion`.
- `Prose` is removed from `@punctul/core/typography`; compose typography primitives directly.
