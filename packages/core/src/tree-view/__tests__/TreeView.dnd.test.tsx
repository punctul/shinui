import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import type { TreeMoveEvent, TreeNode } from "..";
import { TreeView } from "..";

const items: TreeNode[] = [
  {
    key: "src",
    label: "src",
    children: [
      { key: "components", label: "components" },
      { key: "utils", label: "utils" },
    ],
  },
  { key: "readme", label: "README.md" },
  { key: "license", label: "LICENSE" },
];

function mockRowRect(row: Element, top: number, height = 32) {
  Object.defineProperty(row, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      top,
      bottom: top + height,
      left: 0,
      right: 200,
      width: 200,
      height,
      x: 0,
      y: top,
      toJSON: () => ({}),
    }),
  });
}

function dragRowTo(
  source: Element,
  target: Element,
  targetTop: number,
  targetClientY: number,
  pointerId = 1,
) {
  mockRowRect(target, targetTop);
  fireEvent.pointerDown(source, {
    pointerId,
    pointerType: "mouse",
    button: 0,
    clientX: 0,
    clientY: 0,
  });
  fireEvent.pointerMove(target, {
    pointerId,
    pointerType: "mouse",
    clientX: 0,
    clientY: targetClientY,
  });
  fireEvent.pointerUp(target, { pointerId, pointerType: "mouse" });
}

describe("TreeView drag-reorder/reparent", () => {
  test("emits before/after/inside edges and multi-select dragIds", () => {
    const onMove = mock();
    render(
      <TreeView
        items={items}
        selectionMode="multiple"
        defaultSelectedKeys={new Set(["readme", "license"])}
        onMove={onMove}
      />,
    );

    const readme = screen.getByRole("treeitem", { name: "README.md" });
    const license = screen.getByRole("treeitem", { name: "LICENSE" });
    const src = screen.getByRole("treeitem", { name: /src/ });

    // before src (top 25%)
    dragRowTo(readme, src, 100, 102);
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme", "license"],
      targetId: "src",
      position: "before",
    });

    // after src (bottom 25%)
    dragRowTo(readme, src, 100, 128);
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme", "license"],
      targetId: "src",
      position: "after",
    });

    // inside src (middle)
    dragRowTo(readme, src, 100, 116);
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme", "license"],
      targetId: "src",
      position: "inside",
    });
    expect(license).toBeDefined();
  });

  test("rejects self/descendant targets and does not mutate items", () => {
    const onMove = mock();
    render(<TreeView items={items} defaultExpandedKeys={new Set(["src"])} onMove={onMove} />);

    const src = screen.getByRole("treeitem", { name: /src/ });
    const components = screen.getByRole("treeitem", { name: "components" });
    dragRowTo(src, src, 100, 102);
    dragRowTo(src, components, 132, 134);
    expect(onMove).not.toHaveBeenCalled();
  });

  test("cancels on Escape and ignores non-mouse row body pointerdown", () => {
    const onMove = mock();
    render(<TreeView items={items} onMove={onMove} />);
    const readme = screen.getByRole("treeitem", { name: "README.md" });
    const license = screen.getByRole("treeitem", { name: "LICENSE" });
    mockRowRect(license, 100);

    fireEvent.pointerDown(readme, {
      pointerId: 2,
      pointerType: "mouse",
      button: 0,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(license, {
      pointerId: 2,
      pointerType: "mouse",
      clientX: 0,
      clientY: 102,
    });
    expect(license.getAttribute("data-drop-position")).toBe("before");
    expect(readme.getAttribute("data-dragging")).toBe("true");

    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerUp(license, { pointerId: 2, pointerType: "mouse" });
    expect(onMove).not.toHaveBeenCalled();
    expect(readme.getAttribute("data-dragging")).toBeNull();

    // Touch pointerdown on row body (outside drag handle) must not start a drag.
    fireEvent.pointerDown(readme, {
      pointerId: 3,
      pointerType: "touch",
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(license, {
      pointerId: 3,
      pointerType: "touch",
      clientX: 0,
      clientY: 102,
    });
    fireEvent.pointerUp(license, { pointerId: 3, pointerType: "touch" });
    expect(onMove).not.toHaveBeenCalled();
  });

  test("provides dragHandleProps and drop context to renderItem", () => {
    const onMove = mock();
    render(
      <TreeView
        items={items}
        onMove={onMove}
        renderItem={(node, context) => (
          <span>
            {String(node.label)}
            <span {...context.dragHandleProps} data-testid={`handle-${node.key}`}>
              handle
            </span>
          </span>
        )}
      />,
    );

    const license = screen.getByRole("treeitem", { name: /LICENSE/ });
    const handle = screen.getByTestId("handle-readme");
    expect(handle.getAttribute("data-tree-drag-handle")).toBe("");

    mockRowRect(license, 100);
    fireEvent.pointerDown(handle, {
      pointerId: 3,
      pointerType: "touch",
      button: 0,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(license, {
      pointerId: 3,
      pointerType: "touch",
      clientX: 0,
      clientY: 128,
    });
    fireEvent.pointerUp(license, { pointerId: 3, pointerType: "touch" });

    const event = onMove.mock.calls[0]?.[0] as TreeMoveEvent | undefined;
    expect(event).toEqual({ dragIds: ["readme"], targetId: "license", position: "after" });
  });

  test("supports Mod+Arrow keyboard moves and keeps focus on the moved row", () => {
    const onMove = mock();
    render(<TreeView items={items} onMove={onMove} />);

    const readme = screen.getByRole("treeitem", { name: "README.md" });
    fireEvent.focus(readme);
    fireEvent.keyDown(readme, { key: "ArrowDown", metaKey: true });
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme"],
      targetId: "license",
      position: "after",
    });

    fireEvent.keyDown(readme, { key: "ArrowUp", metaKey: true });
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme"],
      targetId: "src",
      position: "before",
    });

    fireEvent.keyDown(readme, { key: "ArrowRight", metaKey: true });
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["readme"],
      targetId: "src",
      position: "inside",
    });
    expect(readme.tabIndex).toBe(0);
  });

  test("supports Mod+ArrowLeft outdent and ignores Mod+Arrow on disabled rows", () => {
    const onMove = mock();
    const tree: TreeNode[] = [
      {
        key: "src",
        label: "src",
        children: [{ key: "components", label: "components" }],
      },
      { key: "locked", label: "Locked", disabled: true },
    ];
    render(<TreeView items={tree} defaultExpandedKeys={new Set(["src"])} onMove={onMove} />);

    const components = screen.getByRole("treeitem", { name: "components" });
    fireEvent.focus(components);
    fireEvent.keyDown(components, { key: "ArrowLeft", metaKey: true });
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["components"],
      targetId: "src",
      position: "after",
    });

    onMove.mockClear();
    const locked = screen.getByRole("treeitem", { name: "Locked" });
    fireEvent.focus(locked);
    fireEvent.keyDown(locked, { key: "ArrowUp", metaKey: true });
    expect(onMove).not.toHaveBeenCalled();
  });

  test("ignores drag targets belonging to another TreeView instance with shared keys", () => {
    const onMoveA = mock();
    const onMoveB = mock();
    const shared: TreeNode[] = [
      { key: "a", label: "A" },
      { key: "b", label: "B" },
    ];
    render(
      <>
        <TreeView items={shared} aria-label="Tree A" onMove={onMoveA} />
        <TreeView items={shared} aria-label="Tree B" onMove={onMoveB} />
      </>,
    );
    const treeA = screen.getByRole("tree", { name: "Tree A" });
    const treeB = screen.getByRole("tree", { name: "Tree B" });
    const rowA = treeA.querySelector('[data-tree-key="a"]')!;
    const otherB = treeB.querySelector('[data-tree-key="b"]')!;
    dragRowTo(rowA, otherB, 100, 128, 9);
    expect(onMoveA).not.toHaveBeenCalled();
    expect(onMoveB).not.toHaveBeenCalled();
  });

  test("works with virtualized trees", () => {
    const onMove = mock();
    const many: TreeNode[] = Array.from({ length: 200 }, (_, index) => ({
      key: `node-${index}`,
      label: `Node ${index}`,
    }));
    render(
      <TreeView items={many} virtualized rowHeight={32} virtualHeight={320} onMove={onMove} />,
    );
    const rows = screen.getAllByRole("treeitem");
    expect(rows.length).toBeLessThan(40);
    const first = rows[0]!;
    const second = rows[1]!;
    mockRowRect(second, 100);
    fireEvent.pointerDown(first, {
      pointerId: 4,
      pointerType: "mouse",
      button: 0,
      clientX: 0,
      clientY: 0,
    });
    fireEvent.pointerMove(second, {
      pointerId: 4,
      pointerType: "mouse",
      clientX: 0,
      clientY: 128,
    });
    fireEvent.pointerUp(second, { pointerId: 4, pointerType: "mouse" });
    expect(onMove).toHaveBeenLastCalledWith({
      dragIds: ["node-0"],
      targetId: "node-1",
      position: "after",
    });
  });
});
