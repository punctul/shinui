<!-- AUTO-GENERATED from apps/docs/content/components/tree-select/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# TreeSelect

> React Server Component (RSC) · [Live documentation](/docs/components/tree-select)

Hierarchical option picker that flattens a tree into a native single-select with indented labels. Native limitation: no search, multi-select, collapsible branches, or cascading disabled state.

## Installation

Eject the source into your project:

```bash
npx shinui add tree-select
```

Or import the published package:

```tsx
import { TreeSelect } from "@punctul/core/tree-select";
```

## Props

### TreeSelect

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly TreeSelectOption[] | — | Option tree flattened depth-first; each node is { value, label, disabled?, children? }, order preserved |
| indent | string | two non-breaking spaces | Per-depth label prefix. Labels are padded because native <option> cannot nest markup |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the shared control surface |

## Source

/docs/components/tree-select
