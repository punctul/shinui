"use client";

import {
  type TreeDropPosition,
  type TreeMoveEvent,
  type TreeNode,
  type TreeSelectionMode,
  TreeView,
} from "@punctul/core/tree-view";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface TreeViewPlaygroundProps {
  selectionMode: TreeSelectionMode;
  virtualized: boolean;
  contentVisibility: boolean;
  nodeCount: number;
  rowHeight: number;
  virtualHeight: number;
  rotateToggleIcon: boolean;
  reorderable: boolean;
  lazyLoad: boolean;
  simulateError: boolean;
}

const baseTree: TreeNode[] = [
  {
    key: "src",
    label: "src",
    children: [
      {
        key: "components",
        label: "components",
        children: [
          { key: "button", label: "Button.tsx", hasChildren: false },
          { key: "dialog", label: "Modal.tsx", hasChildren: false },
          { key: "tabs", label: "Tabs.tsx", hasChildren: false },
        ],
      },
      { key: "hooks", label: "hooks", hasChildren: false },
      { key: "index", label: "index.ts", hasChildren: false },
    ],
  },
  {
    key: "public",
    label: "public",
    children: [{ key: "favicon", label: "favicon.ico", hasChildren: false }],
  },
  { key: "package", label: "package.json", hasChildren: false },
];

function buildProjectTree(nodeCount: number, lazyLoad: boolean): TreeNode[] {
  const extraCount = Math.max(0, nodeCount - 7);
  const extraFiles = Array.from({ length: extraCount }, (_, index) => ({
    key: `generated-${index}`,
    label: `generated-${String(index + 1).padStart(3, "0")}.tsx`,
    hasChildren: false,
  }));

  return [
    {
      ...baseTree[0]!,
      children: [
        ...(baseTree[0]!.children ?? []),
        ...extraFiles.slice(0, Math.ceil(extraCount / 2)),
      ],
    },
    {
      ...baseTree[1]!,
      children: [...(baseTree[1]!.children ?? []), ...extraFiles.slice(Math.ceil(extraCount / 2))],
    },
    baseTree[2]!,
    ...(lazyLoad ? [{ key: "remote", label: "Remote folder", hasChildren: true }] : []),
  ];
}

function removeNodes(nodes: TreeNode[], ids: ReadonlySet<string>, removed: TreeNode[]): TreeNode[] {
  const result: TreeNode[] = [];
  for (const node of nodes) {
    if (ids.has(node.key)) {
      removed.push(node);
      continue;
    }
    result.push(
      node.children ? { ...node, children: removeNodes(node.children, ids, removed) } : node,
    );
  }
  return result;
}

function insertNodes(
  nodes: TreeNode[],
  targetId: string,
  position: TreeDropPosition,
  moving: TreeNode[],
): TreeNode[] {
  const result: TreeNode[] = [];
  for (const node of nodes) {
    if (node.key === targetId) {
      if (position === "inside") {
        result.push({ ...node, children: [...(node.children ?? []), ...moving] });
      } else if (position === "before") {
        result.push(...moving, node);
      } else {
        result.push(node, ...moving);
      }
      continue;
    }
    result.push(
      node.children
        ? { ...node, children: insertNodes(node.children, targetId, position, moving) }
        : node,
    );
  }
  return result;
}

function applyTreeMove(nodes: TreeNode[], event: TreeMoveEvent): TreeNode[] {
  const ids = new Set(event.dragIds);
  const removed: TreeNode[] = [];
  const remaining = removeNodes(nodes, ids, removed);
  if (removed.length === 0) return nodes;
  return insertNodes(remaining, event.targetId, event.position, removed);
}

function TreeViewPreview({
  selectionMode,
  virtualized,
  contentVisibility,
  nodeCount,
  rowHeight,
  virtualHeight,
  rotateToggleIcon,
  reorderable,
  lazyLoad,
  simulateError,
}: TreeViewPlaygroundProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(["index"]));
  const generated = useMemo(() => buildProjectTree(nodeCount, lazyLoad), [nodeCount, lazyLoad]);
  const [reordered, setReordered] = useState<{
    count: number;
    lazyLoad: boolean;
    items: TreeNode[];
  } | null>(null);
  const items =
    reordered?.count === nodeCount && reordered.lazyLoad === lazyLoad ? reordered.items : generated;
  const [lastMove, setLastMove] = useState<string>("none");
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const failedOnceRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const loadChildren = useCallback(
    (node: TreeNode): Promise<readonly TreeNode[]> =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          timersRef.current.delete(timer);
          if (simulateError && !failedOnceRef.current.has(node.key)) {
            failedOnceRef.current.add(node.key);
            reject(new Error("Simulated load failure"));
            return;
          }
          const label = String(node.label);
          resolve([
            { key: `${node.key}-alpha`, label: `${label} / Alpha`, hasChildren: false },
            { key: `${node.key}-beta`, label: `${label} / Beta`, hasChildren: true },
          ]);
        }, 600);
        timersRef.current.add(timer);
      }),
    [simulateError],
  );

  return (
    <div className="flex flex-col gap-md">
      <TreeView
        items={items}
        aria-label="Project files"
        defaultExpandedKeys={new Set(["src", "components"])}
        selectionMode={selectionMode}
        selectedKeys={selected}
        onSelectedChange={setSelected}
        virtualized={virtualized}
        contentVisibility={contentVisibility}
        rotateToggleIcon={rotateToggleIcon}
        {...(lazyLoad ? { loadChildren } : {})}
        {...(virtualized ? { rowHeight, virtualHeight } : {})}
        {...(reorderable
          ? {
              onMove: (event: TreeMoveEvent) => {
                setReordered({
                  count: nodeCount,
                  lazyLoad,
                  items: applyTreeMove(items, event),
                });
                setLastMove(`${event.dragIds.join(", ")} → ${event.targetId} (${event.position})`);
              },
              renderItem: (node: TreeNode, context) => (
                <span className="inline-flex items-center gap-xs">
                  {context.dragHandleProps && (
                    <span {...context.dragHandleProps} aria-hidden="true">
                      ⋮⋮
                    </span>
                  )}
                  <span>{String(node.label)}</span>
                </span>
              ),
            }
          : {})}
        className="w-full"
      />
      <div className="text-shin-base text-foreground-muted">
        {nodeCount} generated nodes · Selected:{" "}
        <strong>{[...selected].join(", ") || "none"}</strong>
        {reorderable ? ` · Last move: ${lastMove}` : ""}
      </div>
    </div>
  );
}

export const Playground = definePlayground<TreeViewPlaygroundProps>({
  component: "TreeView",
  controls: {
    selectionMode: {
      demo: true,
      options: ["single", "multiple", "none"],
      default: "single",
      description: "Row selection behavior",
    },
    virtualized: {
      default: false,
      description: "Enable DOM recycling for deep hierarchies",
    },
    contentVisibility: {
      default: false,
      description: "Apply content-visibility: auto to rows (skip off-screen layout/paint)",
    },
    nodeCount: {
      min: 20,
      max: 300,
      step: 20,
      default: 80,
      description: "Number of generated leaf nodes",
    },
    rowHeight: {
      min: 24,
      max: 48,
      step: 4,
      default: 32,
      description: "Row height in pixels when virtualized",
    },
    virtualHeight: {
      min: 200,
      max: 420,
      step: 20,
      default: 260,
      description: "Scroll viewport height when virtualized",
    },
    rotateToggleIcon: {
      default: true,
      description: "Rotate the chevron when a node expands",
    },
    reorderable: {
      default: false,
      description: "Enable drag-reorder/reparent and Mod+Arrow keyboard moves",
    },
    lazyLoad: {
      default: false,
      description:
        "Load children on demand for a Remote folder with hasChildren (simulated 600ms delay)",
    },
    simulateError: {
      default: false,
      description:
        "When lazy loading is on, fail each node's first load so the error row and Retry button appear",
    },
  },
  snippet: (values) => `<TreeView
  items={projectTree}
  selectionMode="${values.selectionMode}"${values.virtualized ? `\n  virtualized\n  rowHeight={${values.rowHeight}}\n  virtualHeight={${values.virtualHeight}}` : ""}${values.contentVisibility ? "\n  contentVisibility" : ""}${values.rotateToggleIcon ? "\n  rotateToggleIcon" : ""}${values.reorderable ? "\n  onMove={handleMove}" : ""}${values.lazyLoad ? "\n  loadChildren={loadChildren}" : ""}
  defaultExpandedKeys={new Set(["src", "components"])}
  selectedKeys={selectedKeys}
  onSelectedChange={setSelectedKeys}
/>`,
  render: (values) => (
    <TreeViewPreview
      selectionMode={values.selectionMode}
      virtualized={values.virtualized}
      contentVisibility={values.contentVisibility}
      nodeCount={values.nodeCount}
      rowHeight={values.rowHeight}
      virtualHeight={values.virtualHeight}
      rotateToggleIcon={values.rotateToggleIcon}
      reorderable={values.reorderable}
      lazyLoad={values.lazyLoad}
      simulateError={values.simulateError}
    />
  ),
});
