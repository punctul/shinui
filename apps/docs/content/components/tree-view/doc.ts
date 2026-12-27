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
        "Custom row content with level/expanded/selected/hasChildren plus dragging, dropPosition, and dragHandleProps (spread on a handle for touch-safe dragging). Not called for loading/error status rows",
    },
    {
      component: "TreeView",
      name: "loadChildren",
      type: "(node: TreeNode<TData>) => Promise<readonly TreeNode<TData>[]>",
      description:
        "Lazy-loads children when an expandable node without loaded children is expanded. Called once per node (not for nodes with static children); resolved children are cached until the node leaves items",
    },
    {
      component: "TreeView",
      name: "loadingLabel",
      type: "string",
      defaultValue: '"Loading…"',
      description:
        "Text of the non-focusable status row shown beneath a lazy node while its children load",
    },
    {
      component: "TreeView",
      name: "errorLabel",
      type: "string",
      defaultValue: '"Failed to load"',
      description: "Alert text shown beneath a lazy node when loadChildren rejects",
    },
    {
      component: "TreeView",
      name: "retryLabel",
      type: "string",
      defaultValue: '"Retry"',
      description:
        "Label of the focusable retry button in the error row; clicking it (or Enter/Space) re-runs loadChildren",
    },
    {
      component: "TreeView",
      name: "onLoadError",
      type: "(node: TreeNode<TData>, error: unknown) => void",
      description: "Called when loadChildren rejects for a node",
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
      name: "density",
      type: '"compact" | "default" | "ultra"',
      defaultValue: '"compact"',
      description:
        "Density scale for row heights (32/40/24px, coarse pointer 44px) and list typography",
    },
    {
      component: "TreeView",
      name: "virtualized / rowHeight / virtualHeight",
      type: "boolean / number / number | string",
      defaultValue: "false / 32 / 320",
      description:
        "Fixed-height windowing for very large trees; rowHeight defaults to the density-derived row height",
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
      component: "TreeNode",
      name: "key",
      type: "string",
      required: true,
      description: "Unique key across the whole tree (also the lazy cache key)",
    },
    {
      component: "TreeNode",
      name: "label",
      type: "ReactNode",
      required: true,
      description: "Visible row content",
    },
    {
      component: "TreeNode",
      name: "children",
      type: "TreeNode<TData>[]",
      description:
        "Static nested child nodes; non-empty children always take precedence over lazy-loaded children and never trigger loadChildren",
    },
    {
      component: "TreeNode",
      name: "hasChildren",
      type: "boolean",
      defaultValue: "children?.length > 0",
      description:
        'Marks a node as expandable before its children load: true shows the toggle and aria-expanded="false" while unloaded; false keeps it a leaf even when loadChildren is provided. With loadChildren, nodes with children undefined are lazy-loadable unless hasChildren is false',
    },
    {
      component: "TreeNode",
      name: "disabled",
      type: "boolean",
      description: "Disabled nodes cannot be selected or expanded",
    },
    {
      component: "TreeNode",
      name: "data",
      type: "TData",
      description: "Optional payload attached to the node",
    },
    {
      component: "TreeNode",
      name: "toggleIcon",
      type: "ReactNode | ((context: TreeToggleIconContext<TData>) => ReactNode)",
      description: "Optional custom toggle icon for this specific node",
    },
    {
      component: "TreeNode",
      name: "rotateToggleIcon",
      type: "boolean",
      description:
        "Whether this node's toggle icon rotates when expanded (defaults to TreeView's rotateToggleIcon)",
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
    {
      component: "flattenTree",
      name: "options",
      type: "FlattenTreeOptions<TData>",
      description:
        "Optional getChildren/isExpandable overrides (used internally for lazily loaded children and hasChildren hints)",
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
