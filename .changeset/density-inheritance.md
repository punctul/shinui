---
"@punctul/core": minor
---

Density cascades from wrapper elements: default-density components now omit `data-density` when the `density` prop is omitted, inheriting token tiers and component-specific density styles from the nearest `[data-density]` ancestor (or the `:root` default). Passing `density` explicitly still emits `data-density` and overrides ancestors. Compact-default data components (`Table`, `DataTable`, `VirtualList`, `InfiniteList`, `TreeView`, `Command`, `CodeBlock`, `DescriptionList`, `Timeline`) keep emitting `data-density="compact"` by default; pass `density` explicitly to override them inside a wrapper. Portalled overlays do not inherit DOM ancestors and continue to follow an explicit `density` prop.
