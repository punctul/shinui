<!-- AUTO-GENERATED from apps/docs/content/components/transfer/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Transfer

> Client component · [Live documentation](/docs/components/transfer)

Dual-panel list for moving items between available and selected sets with checked-item controls.

## Installation

Eject the source into your project:

```bash
npx shinui add transfer
```

Or import the published package:

```tsx
import { Transfer } from "@punctul/core/transfer";
```

## Props

### Transfer

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly TransferItem[] | — | Items to split on both panels; each item is { value, label, disabled? } and display order is preserved |
| value | readonly string[] | — | Controlled values that belong to the right-hand selected panel |
| defaultValue | readonly string[] | — | Initial selected values for uncontrolled usage |
| onValueChange | (value: string[]) => void | — | Called with a new value array after moving items; the source array is never mutated |
| titles | readonly [ReactNode, ReactNode] | ['Available', 'Selected'] | Panel headings for the left and right lists |
| disabled | boolean | false | Disables every checkbox and move action |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and font size density |
| renderItem | (item: TransferItem, state: { checked: boolean; side: 'available' \| 'selected'; disabled: boolean; density: ShinDensity; onCheckedChange: (checked: boolean) => void }) => ReactNode | — | Replaces the default Checkbox row per item; state.onCheckedChange preserves move state |
| titleAs | 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'h3' | Heading element used for the two panel titles |
| ariaLabel | string | 'Transfer' | Accessible name for the root group |
| moveRightLabel | string | 'Move selected right' | Accessible label for the move-right button |
| moveLeftLabel | string | 'Move selected left' | Accessible label for the move-left button |
| selectAllLabel | (title: string) => string | (title) => "Select all " + title | Accessible label for each panel's select-all checkbox; receives the panel title |
| filterLabel | (title: string) => string | (title) => "Filter " + title | Accessible label for each panel's filter input; receives the panel title |
| emptyLeftLabel | string | 'No items available' | Empty-state text shown when the source panel has no items |
| emptyRightLabel | string | 'No items selected' | Empty-state text shown when the selected panel has no items |
| name | string | — | Form field name emitted as hidden array inputs for selected values |
| searchable | boolean | false | Show filter inputs above both panels to narrow visible items |
| searchPlaceholder | string | 'Filter items...' | Placeholder text for the per-panel search inputs when searchable is enabled |

## Source

/docs/components/transfer
