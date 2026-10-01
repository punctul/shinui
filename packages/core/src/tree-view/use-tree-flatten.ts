import type { FlatTreeNode, TreeNode } from "./types";

/**
 * Flattens a tree into the list of currently visible rows based on which
 * node keys are expanded, annotating ARIA level/setsize/posinset metadata.
 */
export function flattenTree<TData>(
  items: TreeNode<TData>[],
  expandedKeys: Set<string>,
): FlatTreeNode<TData>[] {
  const rows: FlatTreeNode<TData>[] = [];

  const visit = (siblings: TreeNode<TData>[], level: number, parentKey: string | null) => {
    const setSize = siblings.length;

    siblings.forEach((node, siblingIndex) => {
      const children = node.children ?? [];
      const hasChildren = children.length > 0;
      const expanded = hasChildren && expandedKeys.has(node.key);

      rows.push({
        node,
        key: node.key,
        level,
        parentKey,
        index: rows.length,
        setSize,
        posInSet: siblingIndex + 1,
        hasChildren,
        expanded,
        disabled: Boolean(node.disabled),
      });

      if (expanded) {
        visit(children, level + 1, node.key);
      }
    });
  };

  visit(items, 1, null);
  return rows;
}
