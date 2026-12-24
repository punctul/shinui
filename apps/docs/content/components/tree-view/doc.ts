import type { DocItem } from "../../types";

export const doc = {
  slug: "tree-view",
  title: "TreeView",
  description:
    "WAI-ARIA treeview with roving tabindex, hierarchical keyboard navigation (Right expands/first child, Left collapses/parent) and optional row virtualization for large trees.",
  rsc: false,
  npmImport: 'import { TreeView, type TreeNode } from "@punctul/core/tree-view";',
  props: [
    {
      component: "TreeView",
      name: "items",
      type: "TreeNode[]",
      required: true,
      description: "Root nodes; nested children define the hierarchy",
    },
    {
      component: "TreeView",
      name: "expandedKeys / defaultExpandedKeys / onExpandedChange",
      type: "Set<string> / Set<string> / (keys: Set<string>) => void",
      description: "Controlled and uncontrolled expansion state",
    },
    {
      component: "TreeView",
      name: "selectedKeys / defaultSelectedKeys / onSelectedChange",
      type: "Set<string> / Set<string> / (keys: Set<string>) => void",
      description: "Controlled and uncontrolled selection state",
    },
    {
      component: "TreeView",
      name: "selectionMode",
      type: '"none" | "single" | "multiple"',
      defaultValue: '"none"',
      description: "Selection behaviour for Enter/Space and clicks",
    },
    {
      component: "TreeView",
      name: "renderItem",
      type: "(node, context) => ReactNode",
      description:
        "Custom row content with level/expanded/selected/hasChildren plus dragging, dropPosition, and dragHandleProps (spread on a handle for touch-safe dragging)",
    },
    {
      component: "TreeView",
      name: "onMove",
      type: "(event: TreeMoveEvent) => void",
      description:
        "Opt-in drag-reorder/reparent. Emits { dragIds, targetId, position: 'before' | 'after' | 'inside' } without mutating items; Mod+Arrow provides the keyboard equivalent",
    },
    {
      component: "TreeView",
      name: "toggleIcon / renderToggleIcon",
      type: "ReactNode | ((context) => ReactNode)",
      description: "Custom toggle icon or render callback for expandable nodes",
    },
    {
      component: "TreeView",
      name: "rotateToggleIcon",
      type: "boolean",
      defaultValue: "true",
      description: "Whether the toggle icon rotates 90 degrees when expanded",
    },
    {
      component: "TreeView",
      name: "virtualized / rowHeight / virtualHeight",
      type: "boolean / number / number | string",
      defaultValue: "false / 32 / 320",
      description: "Fixed-height windowing for very large trees",
    },
    {
      component: "TreeView",
      name: "contentVisibility",
      type: "boolean",
      defaultValue: "false",
      description:
        "Applies content-visibility: auto to rows so off-screen rows in a large non-virtualized tree skip layout/paint (opt-in)",
    },
    {
      component: "TreeViewChevron",
      name: "…native props",
      type: "ComponentProps<'svg'>",
      description:
        "Default disclosure chevron, also exposed as TreeView.Chevron; pass it to toggleIcon to keep the rotating affordance",
    },
    {
      component: "flattenTree",
      name: "items",
      type: "TreeNode<TData>[]",
      required: true,
      description: "Root nodes to walk into a flat rendering list",
    },
    {
      component: "flattenTree",
      name: "expandedKeys",
      type: "Set<string>",
      required: true,
      description: "Only children of expanded keys are emitted (level starts at 1)",
    },
  ],
  returns: [
    {
      component: "flattenTree",
      name: "node / key",
      type: "TreeNode<TData> / string",
      description: "The source node and its stable key",
    },
    {
      component: "flattenTree",
      name: "level / parentKey",
      type: "number / string | null",
      description: "Depth (1-based) and the key of the parent node (null at the root)",
    },
    {
      component: "flattenTree",
      name: "index / setSize / posInSet",
      type: "number / number / number",
      description: "aria-posinset/aria-setsize geometry for the flattened row",
    },
    {
      component: "flattenTree",
      name: "hasChildren / expanded",
      type: "boolean / boolean",
      description: "Whether the node branches, and whether that branch is currently open",
    },
    {
      component: "flattenTree",
      name: "disabled",
      type: "boolean",
      description: "Whether the node is inert for selection and keyboard navigation",
    },
  ],
} satisfies DocItem;
