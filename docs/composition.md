# Component Composition Conventions

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-25
> **Applies to:** v0.4.x
> **Canonical for:** children/subcomponent/slot/render-prop conventions, escape hatches, and overlap decisions
> **Related:** [Architecture](./architecture.md) · [Component & Hook Guidelines](./component-hooks.md) · [CSS Naming](./css-naming.md)

This guide defines how ShinUI components expose customization. The default is **compose, do
not wrap**: consumers should be able to replace a visual region without abandoning the
component or forking its source.

---

## 1. Rules

1. **Display and layout components use `children` plus subcomponents first.** Convenience
   props (`title`, `as`, `label`) are optional sugar and never the only path.
2. **Stateful components split the shell from the preset.** The shell accepts
   `children`, a `render*` callback, or named slots; data-array presets (`options`,
   `data`) build on that shell and stay available for simple cases.
3. **Element merging uses `render` (via `Slot`) only.** Never `cloneElement`; never inject
   props into arbitrary children.
4. **Slots are for fixed chrome, subcomponents for large regions.** Use `*Slot` for icons,
   headers, summaries, and actions; use compound parts for structural regions (`Card.Header`,
   `Accordion.Trigger`).
5. **A component must never accept a `children` type that it silently drops.** If a region is
   fixed by design, omit `children` from the type and document the slots instead.
6. **Data arrays are for data-shaped widgets.** Charts, calendars, and tables take data;
   layout and chrome widgets (`Transfer`) must keep a composition path.
7. **Consumer event handlers run first.** Wrap built-in behavior with `composeEventHandlers`
   (`@punctul/shared/dom`) so `event.preventDefault()` in a consumer handler cancels it.
8. **User-facing text is a prop.** Every built-in string, including screen-reader text, has a
   `*Label` prop or a `labels` object with an English default.

---

## 2. Reference APIs

| Pattern | Use when | Examples |
| :--- | :--- | :--- |
| Compound `children` | Static layout or visual structure | `Card`, `Alert`, `EmptyState`, `DescriptionList`, `Pagination`, `Table` |
| Root + named subcomponents | Structure with state or semantics | `Accordion`, `Modal`, `AlertDialog`, `Tabs`, `DropdownMenu` |
| `render` prop | Replacing a trigger or single element while keeping behavior | `PopoverTrigger`, `SelectTrigger`, `ComboboxTrigger`, `DropdownMenuTrigger` |
| `*Slot` props | Replacing one fixed region inside a larger widget | `Step.marker`, `TimelineItem.headerSlot`, `Transfer.renderItem` |
| `as` prop | Changing the semantic element/heading level | `AlertTitle.as`, `EmptyStateTitle.as`, `Card.as`, `Text.as`, `Transfer.titleAs` |
| Data preset | Fast path for plain data; built on the composable layer | `DataTable`, charts, calendars |

---

## 3. Overlap Decisions

- **`SegmentedControl` was removed.** Use `ToggleGroup` (`type="single"`,
  `indicator="sliding"`) for non-form view switchers, or `RadioGroup` (`variant="soft"`) for
  form values. Lay out equal-width segments with a grid class on `ToggleGroup`.
- **Filters are composed, not a core component.** `DataTableToolbar` owns the table's light
  search/result/actions row. Multi-field filtering is app-shaped: compose `Popover`,
  `Combobox`/`NativeSelect`, `Input`, and `Badge` directly.
- **Thin presets were removed.** `Banner` (use `Alert`), `SplitButton` (compose `Button` +
  `DropdownMenu`), `TimePicker` (use `Input type="time"`), `TreeSelect` (flatten into
  `NativeSelect` or use `TreeView`/`Combobox`), and `ReasoningPanel` (native `<details>` +
  `StatusIndicator`, or `Accordion`) have no core subpath.

---

## 4. PR Checklist

- [ ] New public regions have a `children`, subcomponent, `render*`, or `*Slot` escape hatch.
- [ ] `children` is removed from the prop type or rendered; it is never destructured into an
      unused binding.
- [ ] Data-array props are optional when `children`/`render*` is provided.
- [ ] Slot names follow `*Slot`; render callbacks follow `render*`.
- [ ] Docs (`doc.ts`) list every new prop and the playground exercises the default path.
- [ ] If a component overlaps an existing one, document the boundary here or in the component
      notes, and prefer deprecation/alias over removal before the next major.
- [ ] Run `bun run check:component-docs`, `bun run check:rules`, and the affected unit tests.
