import { describe, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { TreeNode } from "..";
import { TreeView } from "..";
import { flattenTree } from "../use-tree-flatten";

const items: TreeNode[] = [
  {
    key: "src",
    label: "src",
    children: [
      { key: "components", label: "components" },
      {
        key: "utils",
        label: "utils",
        children: [{ key: "math", label: "math.ts" }],
      },
    ],
  },
  { key: "readme", label: "README.md" },
];

describe("flattenTree", () => {
  test("returns only visible rows with ARIA position metadata", () => {
    const rows = flattenTree(items, new Set());

    expect(rows.map((row) => row.key)).toEqual(["src", "readme"]);
    expect(rows[0]?.level).toBe(1);
    expect(rows[0]?.setSize).toBe(2);
    expect(rows[0]?.posInSet).toBe(1);
    expect(rows[0]?.hasChildren).toBe(true);
    expect(rows[0]?.expanded).toBe(false);
  });

  test("expands nested levels recursively", () => {
    const rows = flattenTree(items, new Set(["src", "utils"]));

    expect(rows.map((row) => row.key)).toEqual(["src", "components", "utils", "math", "readme"]);
    expect(rows[1]?.level).toBe(2);
    expect(rows[3]?.level).toBe(3);
    expect(rows[3]?.parentKey).toBe("utils");
  });
});

describe("TreeView (WAI-ARIA treeview)", () => {
  test("applies density to row height and root data attribute", () => {
    const { container, rerender } = render(
      <TreeView items={items} density="ultra" aria-label="Files" />,
    );
    const tree = container.querySelector<HTMLElement>(".shin-tree-view");
    expect(tree?.getAttribute("data-density")).toBe("ultra");
    expect(tree?.style.getPropertyValue("--shin-tree-row-height")).toBe("24px");

    rerender(<TreeView items={items} density="default" aria-label="Files" />);
    expect(tree?.getAttribute("data-density")).toBe("default");
    expect(tree?.style.getPropertyValue("--shin-tree-row-height")).toBe("40px");
  });

  test("uses compact density by default", () => {
    const { container } = render(<TreeView items={items} aria-label="Files" />);
    const tree = container.querySelector<HTMLElement>(".shin-tree-view");
    expect(tree?.getAttribute("data-density")).toBe("compact");
    expect(tree?.style.getPropertyValue("--shin-tree-row-height")).toBe("32px");
  });

  test("renders collapsed root nodes with tree semantics", () => {
    render(<TreeView items={items} aria-label="Files" />);

    expect(screen.getByRole("tree")).toBeDefined();
    const treeItemsRendered = screen.getAllByRole("treeitem");
    expect(treeItemsRendered).toHaveLength(2);
    expect(screen.queryByText("components")).toBeNull();

    const src = screen.getByRole("treeitem", { name: /src/ });
    expect(src.getAttribute("aria-level")).toBe("1");
    expect(src.getAttribute("aria-expanded")).toBe("false");
    expect(src.getAttribute("aria-posinset")).toBe("1");
    expect(src.getAttribute("aria-setsize")).toBe("2");
  });

  test("updates rows when renderItem changes", () => {
    const { rerender } = render(
      <TreeView items={items} renderItem={(node) => <span>{`A:${String(node.label)}`}</span>} />,
    );
    expect(screen.getByText("A:src")).toBeDefined();

    rerender(
      <TreeView items={items} renderItem={(node) => <span>{`B:${String(node.label)}`}</span>} />,
    );
    expect(screen.getByText("B:src")).toBeDefined();
  });

  test("expands and collapses with the toggle button", () => {
    render(<TreeView items={items} />);

    fireEvent.click(screen.getByRole("button", { name: "Expand src" }));
    expect(screen.getByText("components")).toBeDefined();
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-expanded")).toBe(
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Collapse src" }));
    expect(screen.queryByText("components")).toBeNull();
  });

  test("supports hierarchical keyboard navigation", () => {
    render(<TreeView items={items} />);

    const rows = screen.getAllByRole("treeitem");
    expect(rows[0]?.tabIndex).toBe(0);

    // Down/Up move the roving tabindex.
    fireEvent.keyDown(rows[0]!, { key: "ArrowDown" });
    let current = screen.getAllByRole("treeitem");
    expect(current[1]?.tabIndex).toBe(0);

    fireEvent.keyDown(current[1]!, { key: "ArrowUp" });
    current = screen.getAllByRole("treeitem");
    expect(current[0]?.tabIndex).toBe(0);

    // Right expands a collapsed parent, then moves to its first child.
    fireEvent.keyDown(current[0]!, { key: "ArrowRight" });
    expect(screen.getByText("components")).toBeDefined();
    fireEvent.keyDown(screen.getByRole("treeitem", { name: /src/ }), {
      key: "ArrowRight",
    });
    current = screen.getAllByRole("treeitem");
    expect(current[1]?.getAttribute("aria-level")).toBe("2");
    expect(current[1]?.tabIndex).toBe(0);

    // Left on a leaf moves focus to its parent; Left on the expanded parent collapses it.
    fireEvent.keyDown(current[1]!, { key: "ArrowLeft" });
    current = screen.getAllByRole("treeitem");
    expect(current[0]?.tabIndex).toBe(0);
    expect(screen.getByText("components")).toBeDefined();

    fireEvent.keyDown(current[0]!, { key: "ArrowLeft" });
    expect(screen.queryByText("components")).toBeNull();
  });

  test("selects nodes with Enter in single selection mode", () => {
    render(<TreeView items={items} selectionMode="single" />);

    const src = screen.getByRole("treeitem", { name: /src/ });
    fireEvent.keyDown(src, { key: "Enter" });
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-selected")).toBe(
      "true",
    );

    fireEvent.keyDown(screen.getByRole("treeitem", { name: "README.md" }), {
      key: " ",
    });
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-selected")).toBe(
      "false",
    );
    expect(screen.getByRole("treeitem", { name: "README.md" }).getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  test("virtualized mode keeps a bounded DOM for large trees", () => {
    const large: TreeNode[] = Array.from({ length: 500 }, (_, index) => ({
      key: `node-${index}`,
      label: `Node ${index}`,
    }));

    const { container } = render(
      <TreeView items={large} virtualized rowHeight={32} virtualHeight={300} />,
    );

    const rendered = container.querySelectorAll('[role="treeitem"]');
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(40);
  });

  test("virtualized keyboard navigation focuses rows outside the rendered window", async () => {
    const large: TreeNode[] = Array.from({ length: 500 }, (_, index) => ({
      key: `node-${index}`,
      label: `Node ${index}`,
    }));

    render(<TreeView items={large} virtualized rowHeight={32} virtualHeight={300} />);
    const tree = screen.getByRole("tree");

    let currentScroll = 0;
    Object.defineProperty(tree, "scrollTop", {
      get: () => currentScroll,
      set: (value: number) => {
        currentScroll = value;
      },
      configurable: true,
    });
    Object.defineProperty(tree, "scrollTo", {
      value: (options: { top?: number }) => {
        currentScroll = options.top ?? currentScroll;
      },
      configurable: true,
      writable: true,
    });

    // Rows inside the window focus immediately.
    fireEvent.keyDown(screen.getAllByRole("treeitem")[0]!, {
      key: "ArrowDown",
    });
    expect(document.activeElement?.getAttribute("role")).toBe("treeitem");

    // Jump far outside the rendered window: the list scrolls, the window
    // updates and focus lands on the target row.
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "End" });
    Object.defineProperty(tree, "scrollTop", {
      value: currentScroll,
      configurable: true,
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    act(() => {
      tree.dispatchEvent(new Event("scroll"));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    const active = document.activeElement as HTMLElement | null;
    expect(active?.getAttribute("role")).toBe("treeitem");
    expect(active?.textContent).toContain("Node 499");
  });

  test("renders default SVG chevron icon with stroke and polyline", () => {
    const { container } = render(<TreeView items={items} />);
    const chevronSvg = container.querySelector(".shin-tree-view-chevron");
    expect(chevronSvg).toBeDefined();
    expect(chevronSvg?.tagName.toLowerCase()).toBe("svg");
    expect(chevronSvg?.querySelector("polyline")).toBeDefined();
  });

  test("supports custom toggleIcon as a ReactNode", () => {
    const { getByTestId } = render(
      <TreeView items={items} toggleIcon={<span data-testid="custom-node-icon">👉</span>} />,
    );
    expect(getByTestId("custom-node-icon")).toBeDefined();
  });

  test("supports custom toggleIcon as a render function with expanded state", () => {
    const { getByTestId } = render(
      <TreeView
        items={items}
        toggleIcon={({ expanded, node }) => (
          <span data-testid={`fn-icon-${node.key}`}>{expanded ? "open" : "closed"}</span>
        )}
      />,
    );
    expect(getByTestId("fn-icon-src").textContent).toBe("closed");
    fireEvent.click(screen.getByRole("button", { name: "Expand src" }));
    expect(getByTestId("fn-icon-src").textContent).toBe("open");
  });

  test("supports renderToggleIcon prop", () => {
    const { getByTestId } = render(
      <TreeView
        items={items}
        renderToggleIcon={({ node }) => (
          <span data-testid={`render-icon-${node.key}`}>icon-{node.key}</span>
        )}
      />,
    );
    expect(getByTestId("render-icon-src").textContent).toBe("icon-src");
  });

  test("supports node-level toggleIcon override", () => {
    const customItems: TreeNode[] = [
      {
        key: "folder",
        label: "Folder",
        toggleIcon: <span data-testid="folder-icon">📁</span>,
        children: [{ key: "file", label: "File" }],
      },
    ];
    const { getByTestId } = render(<TreeView items={customItems} />);
    expect(getByTestId("folder-icon")).toBeDefined();
  });

  test("supports rotateToggleIcon={false} disabling rotation attribute", () => {
    const { container } = render(<TreeView items={items} rotateToggleIcon={false} />);
    const toggleIconWrapper = container.querySelector(".shin-tree-view-toggle-icon");
    expect(toggleIconWrapper?.getAttribute("data-rotate")).toBe("false");
  });

  test("re-renders only the affected rows when focus moves", () => {
    let renderCount = 0;
    render(
      <TreeView
        items={[
          { key: "a", label: "A" },
          { key: "b", label: "B" },
          { key: "c", label: "C" },
        ]}
        renderItem={(node) => {
          renderCount += 1;
          return node.label;
        }}
      />,
    );

    const rows = screen.getAllByRole("treeitem");
    const before = renderCount;

    fireEvent.keyDown(rows[0] as HTMLElement, { key: "ArrowDown" });

    // Only the previously-focused and newly-focused rows re-render (memoized).
    expect(renderCount - before).toBeLessThanOrEqual(2);
  });

  test("applies content-visibility opt-in to the root", () => {
    const { container } = render(<TreeView items={items} contentVisibility />);
    const root = container.querySelector(".shin-tree-view");
    expect(root?.getAttribute("data-content-visibility")).toBe("true");
    expect((root as HTMLElement)?.style.getPropertyValue("--shin-tree-row-height")).toBe("32px");
  });

  test("ignores clicks on buttons inside a row but still selects from the row label", () => {
    const onSelectedChange = mock(() => {});
    render(
      <TreeView
        items={items}
        selectionMode="single"
        onSelectedChange={onSelectedChange}
        renderItem={(node) => (
          <>
            <span>{String(node.label)}</span>
            <button type="button">Edit</button>
          </>
        )}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]!);
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-selected")).toBe(
      "false",
    );

    fireEvent.click(screen.getByText("src"));
    expect(onSelectedChange).toHaveBeenCalled();
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  test("does not toggle a parent row when clicking a button inside it", () => {
    render(
      <TreeView
        items={items}
        selectionMode="none"
        renderItem={(node) => (
          <>
            <span>{String(node.label)}</span>
            <button type="button">Edit</button>
          </>
        )}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]!);
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(screen.queryByText("components")).toBeNull();

    fireEvent.click(screen.getByText("src"));
    expect(screen.getByRole("treeitem", { name: /src/ }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByText("components")).toBeDefined();
  });
});
