<!-- AUTO-GENERATED from apps/docs/content/components/tree-view/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# TreeView

> Client component · [Live documentation](/docs/components/tree-view)

WAI-ARIA treeview with roving tabindex, hierarchical keyboard navigation (Right expands/first child, Left collapses/parent) and optional row virtualization for large trees.

## Installation

Eject the source into your project:

```bash
npx shinui add tree-view
```

Or import the published package:

```tsx
import { TreeView, type TreeNode } from "@punctul/core/tree-view";
```

## Props

### TreeView

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| items * | TreeNode[] | — | Root nodes; nested children define the hierarchy |
| expandedKeys / defaultExpandedKeys / onExpandedChange | Set<string> / Set<string> / (keys: Set<string>) => void | — | Controlled and uncontrolled expansion state |
| selectedKeys / defaultSelectedKeys / onSelectedChange | Set<string> / Set<string> / (keys: Set<string>) => void | — | Controlled and uncontrolled selection state |
| selectionMode | "none" \| "single" \| "multiple" | "none" | Selection behaviour for Enter/Space and clicks |
| renderItem | (node, context) => ReactNode | — | Custom row content with level/expanded/selected/hasChildren plus dragging, dropPosition, and dragHandleProps (spread on a handle for touch-safe dragging) |
| onMove | (event: TreeMoveEvent) => void | — | Opt-in drag-reorder/reparent. Emits { dragIds, targetId, position: 'before' \| 'after' \| 'inside' } without mutating items; Mod+Arrow provides the keyboard equivalent |
| toggleIcon / renderToggleIcon | ReactNode \| ((context) => ReactNode) | — | Custom toggle icon or render callback for expandable nodes |
| rotateToggleIcon | boolean | true | Whether the toggle icon rotates 90 degrees when expanded |
| virtualized / rowHeight / virtualHeight | boolean / number / number \| string | false / 32 / 320 | Fixed-height windowing for very large trees |
| contentVisibility | boolean | false | Applies content-visibility: auto to rows so off-screen rows in a large non-virtualized tree skip layout/paint (opt-in) |

### TreeViewChevron

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'svg'> | — | Default disclosure chevron, also exposed as TreeView.Chevron; pass it to toggleIcon to keep the rotating affordance |

### flattenTree

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| items * | TreeNode<TData>[] | — | Root nodes to walk into a flat rendering list |
| expandedKeys * | Set<string> | — | Only children of expanded keys are emitted (level starts at 1) |

### flattenTree

| Return key | Type | Description |
| :--- | :--- | :--- |
| node / key | TreeNode<TData> / string | The source node and its stable key |
| level / parentKey | number / string \| null | Depth (1-based) and the key of the parent node (null at the root) |
| index / setSize / posInSet | number / number / number | aria-posinset/aria-setsize geometry for the flattened row |
| hasChildren / expanded | boolean / boolean | Whether the node branches, and whether that branch is currently open |
| disabled | boolean | Whether the node is inert for selection and keyboard navigation |

## Source

/docs/components/tree-view
