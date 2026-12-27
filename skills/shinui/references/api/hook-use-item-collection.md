<!-- AUTO-GENERATED from apps/docs/content/hooks/use-item-collection/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useItemCollection

> Headless utility hook · [Live documentation](/docs/hooks/use-item-collection)

Ordered, id-keyed collection backing listbox/menu/combobox items. Items register by a stable id; pass the item node to order it by its document position at registration, or omit it to preserve first-seen order. Registration returns an unregister cleanup, so conditionally rendered items never leave stale entries behind.

## Installation

Eject the source into your project:

```bash
npx shinui add use-item-collection
```

Or import the published package:

```tsx
import { useItemCollection } from "@punctul/primitives/state";
```

## Return value

Signature: `UseItemCollectionReturn<T>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| items | Map<string, T> | Registered items keyed by stable id |
| orderedIds | string[] | Ids in document order for items registered with a node, otherwise first-seen order |
| registerItem | (id: string, item: T, node?: HTMLElement \| null) => () => void | Register or update an item; pass node to sort by document order. The return value unregisters it |
| registerNode | (id: string, node: HTMLElement \| null) => void | Attach or replace an item's node without changing its first-seen order; document order recomputes when the node changes |
| unregisterItem | (id: string) => void | Remove an item by id |
| getItem | (id: string) => T \| undefined | O(1) metadata lookup |

## Source

/docs/hooks/use-item-collection
