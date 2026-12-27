import type { FlatTreeNode, TreeNode } from "./types";

export interface FlattenTreeOptions<TData> {
  /** Overrides a node's children (e.g. lazily loaded children). */
  getChildren?: (node: TreeNode<TData>) => readonly TreeNode<TData>[] | undefined;
  /** Overrides whether a node is expandable (e.g. `hasChildren` lazy hints). */
  isExpandable?: (node: TreeNode<TData>) => boolean;
}

/**
 * Flattens a tree into the list of currently visible rows based on which
 * node keys are expanded, annotating ARIA level/setsize/posinset metadata.
 */
export function flattenTree<TData>(
  items: TreeNode<TData>[],
  expandedKeys: Set<string>,
  options?: FlattenTreeOptions<TData>,
): FlatTreeNode<TData>[] {
  const rows: FlatTreeNode<TData>[] = [];

  const visit = (siblings: readonly TreeNode<TData>[], level: number, parentKey: string | null) => {
    const setSize = siblings.length;

    siblings.forEach((node, siblingIndex) => {
      const children = (options?.getChildren ? options.getChildren(node) : node.children) ?? [];
      const hasChildren = options?.isExpandable
        ? options.isExpandable(node)
        : children.length > 0 || node.hasChildren === true;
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
