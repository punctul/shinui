import type { DocItem } from "../../types";

export const doc = {
  slug: "use-selection",
  title: "useSelection",
  description:
    "Unified single/multi selection state with select-all, range selection, and controlled/uncontrolled support for tables, lists, and trees.",
  rsc: false,
  npmImport: 'import { useSelection } from "@punctul/primitives/state";',
  props: [
    {
      component: "useSelection",
      name: "mode",
      type: '"single" | "multiple"',
      defaultValue: '"multiple"',
      description: "Single or multiple selection mode",
    },
    {
      component: "useSelection",
      name: "selected",
      type: "ReadonlySet<TId>",
      description: "Controlled selected id set",
    },
    {
      component: "useSelection",
      name: "defaultSelected",
      type: "ReadonlySet<TId>",
      description: "Initial set for uncontrolled usage",
    },
    {
      component: "useSelection",
      name: "onSelectionChange",
      type: "(selected: Set<TId>) => void",
      description: "Called with the next selected set",
    },
    {
      component: "useSelection",
      name: "items",
      type: "readonly TId[]",
      description: "Ordered ids used by selectAll, selectRange, and all-selected checks",
    },
  ],
  returnType: "UseSelectionResult<TId>",
  returns: [
    {
      component: "useSelection",
      name: "selected",
      type: "Set<TId>",
      description: "Current selected ids",
    },
    {
      component: "useSelection",
      name: "isSelected",
      type: "(id: TId) => boolean",
      description: "Whether an id is selected",
    },
    {
      component: "useSelection",
      name: "setSelected",
      type: "Set<TId> | ((prev: Set<TId>) => Set<TId>) => void",
      description: "Direct state setter",
    },
    {
      component: "useSelection",
      name: "toggle",
      type: "(id: TId) => void",
      description: "Toggle/select an id",
    },
    {
      component: "useSelection",
      name: "select",
      type: "(id: TId) => void",
      description: "Select an id",
    },
    {
      component: "useSelection",
      name: "deselect",
      type: "(id: TId) => void",
      description: "Deselect an id",
    },
    {
      component: "useSelection",
      name: "clear",
      type: "() => void",
      description: "Clear the selection",
    },
    {
      component: "useSelection",
      name: "selectAll",
      type: "() => void",
      description: "Select every item",
    },
    {
      component: "useSelection",
      name: "toggleAll",
      type: "(checked: boolean) => void",
      description: "Add or remove every item while preserving ids outside items",
    },
    {
      component: "useSelection",
      name: "selectRange",
      type: "(from: TId, to: TId) => void",
      description: "Select the inclusive slice between two ids in items",
    },
    {
      component: "useSelection",
      name: "isAllSelected",
      type: "boolean",
      description: "Whether every item is selected",
    },
    {
      component: "useSelection",
      name: "isSomeSelected",
      type: "boolean",
      description: "Whether some but not all items are selected",
    },
  ],
} satisfies DocItem;
