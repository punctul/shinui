---
"@punctul/core": minor
---

Add lazy/async children loading to `TreeView`:
- `TreeNode.hasChildren` marks a node as expandable before its children exist; explicit `false` keeps a node a leaf.
- `TreeView` accepts `loadChildren` to fetch children on first expansion of a lazy node (static non-empty `children` always win and never trigger loading), `loadingLabel` ("Loading…"), `errorLabel` ("Failed to load"), `retryLabel` ("Retry"), and `onLoadError`.
- Expansion shows a non-focusable `role="status"` loading row and `aria-busy` on the parent treeitem; failures render a `role="alert"` row with a focusable Retry button. Loaded children are cached per node key, ignored after unmount, and pruned when the node leaves `items`. Works with keyboard navigation and virtualization.
- `flattenTree` gains optional `FlattenTreeOptions` (`getChildren`/`isExpandable`) for lazy trees.
