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
| ariaLabel | string | 'Transfer' | Accessible name for the root group |
| moveRightLabel | string | 'Move selected right' | Accessible label for the move-right button |
| moveLeftLabel | string | 'Move selected left' | Accessible label for the move-left button |
| emptyLeftLabel | string | 'No items available' | Empty-state text shown when the source panel has no items |
| emptyRightLabel | string | 'No items selected' | Empty-state text shown when the selected panel has no items |

## Source

/docs/components/transfer
