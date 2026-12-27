<!-- AUTO-GENERATED from apps/docs/content/hooks/use-selection/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useSelection

> Headless utility hook · [Live documentation](/docs/hooks/use-selection)

Unified single/multi selection state with select-all, range selection, and controlled/uncontrolled support for tables, lists, and trees.

## Installation

Eject the source into your project:

```bash
npx shinui add use-selection
```

Or import the published package:

```tsx
import { useSelection } from "@punctul/primitives/state";
```

## Parameters & options

### useSelection

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode | "single" \| "multiple" | "multiple" | Single or multiple selection mode |
| selected | ReadonlySet<TId> | — | Controlled selected id set |
| defaultSelected | ReadonlySet<TId> | — | Initial set for uncontrolled usage |
| onSelectionChange | (selected: Set<TId>) => void | — | Called with the next selected set |
| items | readonly TId[] | — | Ordered ids used by selectAll, selectRange, and all-selected checks |

## Return value

Signature: `UseSelectionResult<TId>`

### useSelection

| Return key | Type | Description |
| :--- | :--- | :--- |
| selected | Set<TId> | Current selected ids |
| isSelected | (id: TId) => boolean | Whether an id is selected |
| setSelected | Set<TId> \| ((prev: Set<TId>) => Set<TId>) => void | Direct state setter |
| toggle | (id: TId) => void | Toggle/select an id |
| select | (id: TId) => void | Select an id |
| deselect | (id: TId) => void | Deselect an id |
| clear | () => void | Clear the selection |
| selectAll | () => void | Select every item |
| toggleAll | (checked: boolean) => void | Add or remove every item while preserving ids outside items |
| selectRange | (from: TId, to: TId) => void | Select the inclusive slice between two ids in items |
| isAllSelected | boolean | Whether every item is selected |
| isSomeSelected | boolean | Whether some but not all items are selected |

## Source

/docs/hooks/use-selection
