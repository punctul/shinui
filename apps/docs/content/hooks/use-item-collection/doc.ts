import type { DocItem } from "../../types";

export const doc = {
  slug: "use-item-collection",
  title: "useItemCollection",
  description:
    "Ordered, id-keyed collection backing listbox/menu/combobox items. Items register by a stable id; pass the item node to order it by its document position at registration, or omit it to preserve first-seen order. Registration returns an unregister cleanup, so conditionally rendered items never leave stale entries behind.",
  rsc: false,
  npmImport: 'import { useItemCollection } from "@punctul/primitives/state";',
  returnType: "UseItemCollectionReturn<T>",
  props: [],
  returns: [
    {
      name: "items",
      type: "Map<string, T>",
      description: "Registered items keyed by stable id",
    },
    {
      name: "orderedIds",
      type: "string[]",
      description:
        "Ids in document order for items registered with a node, otherwise first-seen order",
    },
    {
      name: "registerItem",
      type: "(id: string, item: T, node?: HTMLElement | null) => () => void",
      description:
        "Register or update an item; pass node to sort by document order. The return value unregisters it",
    },
    {
      name: "registerNode",
      type: "(id: string, node: HTMLElement | null) => void",
      description:
        "Attach or replace an item's node without changing its first-seen order; document order recomputes when the node changes",
    },
    {
      name: "unregisterItem",
      type: "(id: string) => void",
      description: "Remove an item by id",
    },
    {
      name: "getItem",
      type: "(id: string) => T | undefined",
      description: "O(1) metadata lookup",
    },
  ],
} satisfies DocItem;
