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
| renderItem | (node, context) => ReactNode | — | Custom row content with level/expanded/selected/hasChildren plus dragging, dropPosition, and dragHandleProps (spread on a handle for touch-safe dragging). Not called for loading/error status rows |
| loadChildren | (node: TreeNode<TData>) => Promise<readonly TreeNode<TData>[]> | — | Lazy-loads children when an expandable node without loaded children is expanded. Called once per node (not for nodes with static children); resolved children are cached until the node leaves items |
| loadingLabel | string | "Loading…" | Text of the non-focusable status row shown beneath a lazy node while its children load |
| errorLabel | string | "Failed to load" | Alert text shown beneath a lazy node when loadChildren rejects |
| retryLabel | string | "Retry" | Label of the focusable retry button in the error row; clicking it (or Enter/Space) re-runs loadChildren |
| onLoadError | (node: TreeNode<TData>, error: unknown) => void | — | Called when loadChildren rejects for a node |
| onMove | (event: TreeMoveEvent) => void | — | Opt-in drag-reorder/reparent. Emits { dragIds, targetId, position: 'before' \| 'after' \| 'inside' } without mutating items; Mod+Arrow provides the keyboard equivalent |
| toggleIcon / renderToggleIcon | ReactNode \| ((context) => ReactNode) | — | Custom toggle icon or render callback for expandable nodes |
| rotateToggleIcon | boolean | true | Whether the toggle icon rotates 90 degrees when expanded |
| density | "compact" \| "default" \| "ultra" | "compact" | Density scale for row heights (32/40/24px, coarse pointer 44px) and list typography |
| virtualized / rowHeight / virtualHeight | boolean / number / number \| string | false / 32 / 320 | Fixed-height windowing for very large trees; rowHeight defaults to the density-derived row height |
| contentVisibility | boolean | false | Applies content-visibility: auto to rows so off-screen rows in a large non-virtualized tree skip layout/paint (opt-in) |

### TreeNode

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| key * | string | — | Unique key across the whole tree (also the lazy cache key) |
| label * | ReactNode | — | Visible row content |
| children | TreeNode<TData>[] | — | Static nested child nodes; non-empty children always take precedence over lazy-loaded children and never trigger loadChildren |
| hasChildren | boolean | children?.length > 0 | Marks a node as expandable before its children load: true shows the toggle and aria-expanded="false" while unloaded; false keeps it a leaf even when loadChildren is provided. With loadChildren, nodes with children undefined are lazy-loadable unless hasChildren is false |
| disabled | boolean | — | Disabled nodes cannot be selected or expanded |
| data | TData | — | Optional payload attached to the node |
| toggleIcon | ReactNode \| ((context: TreeToggleIconContext<TData>) => ReactNode) | — | Optional custom toggle icon for this specific node |
| rotateToggleIcon | boolean | — | Whether this node's toggle icon rotates when expanded (defaults to TreeView's rotateToggleIcon) |

### TreeViewChevron

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'svg'> | — | Default disclosure chevron, also exposed as TreeView.Chevron; pass it to toggleIcon to keep the rotating affordance |

### flattenTree

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| items * | TreeNode<TData>[] | — | Root nodes to walk into a flat rendering list |
| expandedKeys * | Set<string> | — | Only children of expanded keys are emitted (level starts at 1) |
| options | FlattenTreeOptions<TData> | — | Optional getChildren/isExpandable overrides (used internally for lazily loaded children and hasChildren hints) |

## Return value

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
