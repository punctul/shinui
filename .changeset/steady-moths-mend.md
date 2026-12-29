---
"@punctul/core": minor
"@punctul/primitives": minor
"@punctul/shared": patch
"@punctul/tokens": patch
"shinui": patch
---

Fixes from a repository audit.

- Published `.d.ts` files resolve under `moduleResolution: "NodeNext"` (bare `".."` imports).
- The CLI no longer writes outside the project through a symlinked `lib/shinui` or `shinui.json`.
- An editable `DatePicker` with invalid text now blocks submission instead of sending the old date.
- `Form` with `form={useForm()}` runs a native `action` / `formAction` after validation.
- Clicking a `ComboboxItem` keeps focus in the input.
- `useFloating` positions overlays whose node changes after hydration.
- `useLocalStorage` keeps sibling hooks in sync when a write fails.
- `useVirtualList` updates measured row offsets in O(log n).
- `useSlidingIndicator` no longer loses its transition when its first frame is cancelled.

**Breaking:** the unused `findFirstInvalidElement` is removed from `@punctul/primitives/form`.
