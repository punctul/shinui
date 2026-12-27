import { describe, expect, mock, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { TreeNode } from "..";
import { TreeView } from "..";

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const flush = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

describe("TreeView lazy children", () => {
  test("loads children on first expand, shows loading status and renders resolved children", async () => {
    const deferred = createDeferred<readonly TreeNode[]>();
    const loadChildren = mock((_node: TreeNode) => deferred.promise);
    const renderItemKeys: string[] = [];
    const { container } = render(
      <TreeView
        items={[
          { key: "remote", label: "Remote", hasChildren: true },
          { key: "leaf", label: "Leaf" },
        ]}
        loadChildren={loadChildren}
        renderItem={(node) => {
          renderItemKeys.push(node.key);
          return <span>{node.label}</span>;
        }}
      />,
    );

    expect(loadChildren).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getAllByRole("treeitem")).toHaveLength(2);

    const remote = () => container.querySelector<HTMLElement>('[data-tree-key="remote"]');
    expect(remote()?.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(loadChildren.mock.calls[0]?.[0]?.key).toBe("remote");
    expect(remote()?.getAttribute("aria-expanded")).toBe("true");
    expect(remote()?.getAttribute("aria-busy")).toBe("true");

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Loading…");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(screen.getAllByRole("treeitem")).toHaveLength(2);
    expect(renderItemKeys).not.toContain("status:remote");

    await act(async () => {
      deferred.resolve([
        { key: "remote-a", label: "Remote A" },
        { key: "remote-b", label: "Remote B" },
      ]);
      await deferred.promise;
    });

    expect(screen.queryByRole("status")).toBeNull();
    expect(remote()?.getAttribute("aria-busy")).toBeNull();
    expect(remote()?.getAttribute("aria-expanded")).toBe("true");
    const child = screen.getByRole("treeitem", { name: "Remote A" });
    expect(child.getAttribute("aria-level")).toBe("2");
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(renderItemKeys).toEqual(expect.arrayContaining(["remote", "remote-a", "remote-b"]));
  });

  test("does not call loadChildren for static children or before expansion", () => {
    const loadChildren = mock(() => Promise.resolve([]));
    render(
      <TreeView
        items={[
          {
            key: "src",
            label: "src",
            children: [{ key: "static-child", label: "Static child" }],
          },
        ]}
        loadChildren={loadChildren}
      />,
    );

    expect(loadChildren).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Expand src" }));
    expect(screen.getByText("Static child")).toBeDefined();
    expect(loadChildren).not.toHaveBeenCalled();
  });

  test("shows an error alert with retry and reloads on retry", async () => {
    const first = createDeferred<readonly TreeNode[]>();
    const second = createDeferred<readonly TreeNode[]>();
    const loadChildren = mock(() => second.promise);
    loadChildren.mockImplementationOnce(() => first.promise);
    const onLoadError = mock((_node: TreeNode, _error: unknown) => {});
    const failure = new Error("boom");
    const { container } = render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={loadChildren}
        onLoadError={onLoadError}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    expect(screen.getByRole("status")).toBeDefined();

    await act(async () => {
      first.reject(failure);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Failed to load");
    expect(onLoadError).toHaveBeenCalledTimes(1);
    expect(onLoadError.mock.calls[0]).toEqual([
      expect.objectContaining({ key: "remote" }),
      failure,
    ]);
    expect(
      container.querySelector('[data-tree-key="remote"]')?.getAttribute("aria-busy"),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("status").textContent).toContain("Loading…");
    expect(screen.queryByRole("alert")).toBeNull();

    await act(async () => {
      second.resolve([{ key: "recovered", label: "Recovered" }]);
      await second.promise;
    });

    expect(screen.getByRole("treeitem", { name: "Recovered" })).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("supports custom loading, error and retry labels", async () => {
    const deferred = createDeferred<readonly TreeNode[]>();
    const loadChildren = mock(() => deferred.promise);
    render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={loadChildren}
        loadingLabel="Fetching…"
        errorLabel="Could not load"
        retryLabel="Try again"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    expect(screen.getByRole("status").textContent).toContain("Fetching…");

    await act(async () => {
      deferred.reject(new Error("nope"));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(screen.getByRole("alert").textContent).toContain("Could not load");
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
  });

  test("caches loaded children, does not reload on re-expand, and static children take precedence", async () => {
    const loadChildren = mock(() => Promise.resolve([{ key: "loaded", label: "Loaded" }]));
    const { rerender } = render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    await flush();
    expect(screen.getByText("Loaded")).toBeDefined();
    expect(loadChildren).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Collapse Remote" }));
    expect(screen.queryByText("Loaded")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    expect(screen.getByText("Loaded")).toBeDefined();
    expect(loadChildren).toHaveBeenCalledTimes(1);

    rerender(
      <TreeView
        items={[
          {
            key: "remote",
            label: "Remote",
            children: [{ key: "static", label: "Static child" }],
          },
        ]}
        loadChildren={loadChildren}
      />,
    );

    expect(screen.getByText("Static child")).toBeDefined();
    expect(screen.queryByText("Loaded")).toBeNull();
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });

  test("prunes cached children when a lazy node leaves items so it reloads when re-added", async () => {
    const loadChildren = mock(() => Promise.resolve([{ key: "loaded", label: "Loaded" }]));
    const { rerender } = render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        defaultExpandedKeys={new Set(["remote"])}
        loadChildren={loadChildren}
      />,
    );

    await flush();
    expect(screen.getByText("Loaded")).toBeDefined();
    expect(loadChildren).toHaveBeenCalledTimes(1);

    rerender(<TreeView items={[{ key: "other", label: "Other" }]} loadChildren={loadChildren} />);
    expect(screen.queryByText("Loaded")).toBeNull();

    rerender(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );
    await flush();
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Loaded")).toBeDefined();
  });

  test("hasChildren controls toggle and aria-expanded for lazy-capable trees", () => {
    const loadChildren = mock(() => Promise.resolve([]));
    const { container } = render(
      <TreeView
        items={[
          { key: "leaf", label: "Leaf", hasChildren: false },
          { key: "hint", label: "Hint", hasChildren: true },
        ]}
        loadChildren={loadChildren}
        renderItem={(node, context) => (
          <span>{`${String(node.label)}${context.hasChildren ? " (branch)" : ""}`}</span>
        )}
      />,
    );

    const leaf = container.querySelector<HTMLElement>('[data-tree-key="leaf"]');
    const hint = container.querySelector<HTMLElement>('[data-tree-key="hint"]');
    expect(leaf?.querySelector(".shin-tree-view-toggle")).toBeNull();
    expect(leaf?.getAttribute("aria-expanded")).toBeNull();
    expect(leaf?.textContent).toBe("Leaf");

    expect(hint?.querySelector(".shin-tree-view-toggle")).not.toBeNull();
    expect(hint?.getAttribute("aria-expanded")).toBe("false");
    expect(hint?.textContent).toContain("Hint (branch)");
  });

  test("keyboard expansion loads lazily and roving navigation skips status rows", async () => {
    const deferred = createDeferred<readonly TreeNode[]>();
    const loadChildren = mock(() => deferred.promise);
    const { container } = render(
      <TreeView
        items={[
          { key: "remote", label: "Remote", hasChildren: true },
          { key: "leaf", label: "Leaf" },
        ]}
        loadChildren={loadChildren}
      />,
    );
    const remote = container.querySelector<HTMLElement>('[data-tree-key="remote"]');
    const leaf = container.querySelector<HTMLElement>('[data-tree-key="leaf"]');
    expect(remote).not.toBeNull();
    expect(leaf).not.toBeNull();

    act(() => {
      remote?.focus();
    });
    fireEvent.keyDown(remote as HTMLElement, { key: "ArrowRight" });
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toBeDefined();

    fireEvent.keyDown(remote as HTMLElement, { key: "ArrowDown" });
    expect(document.activeElement).toBe(leaf);

    fireEvent.keyDown(leaf as HTMLElement, { key: "Home" });
    expect(document.activeElement).toBe(remote);

    await act(async () => {
      deferred.resolve([{ key: "child", label: "Child" }]);
      await deferred.promise;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(screen.getByRole("treeitem", { name: "Child" })).toBeDefined();
  });

  test("renders lazy status and loaded children in virtualized mode", async () => {
    const deferred = createDeferred<readonly TreeNode[]>();
    const loadChildren = mock(() => deferred.promise);
    const { container } = render(
      <TreeView
        items={[
          { key: "remote", label: "Remote", hasChildren: true },
          { key: "leaf", label: "Leaf" },
        ]}
        virtualized
        rowHeight={32}
        virtualHeight={200}
        loadChildren={loadChildren}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    expect(screen.getByRole("status").textContent).toContain("Loading…");

    await act(async () => {
      deferred.resolve([{ key: "child", label: "Child" }]);
      await deferred.promise;
    });

    expect(screen.getByRole("treeitem", { name: "Child" })).toBeDefined();
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(3);
    expect(screen.queryByRole("status")).toBeNull();
  });

  test("ignores pending load resolutions and rejections after unmount", async () => {
    const errorSpy = spyOn(console, "error").mockImplementation(() => {});
    const onLoadError = mock((_node: TreeNode, _error: unknown) => {});

    const resolved = createDeferred<readonly TreeNode[]>();
    const first = render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={() => resolved.promise}
        onLoadError={onLoadError}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    first.unmount();
    await act(async () => {
      resolved.resolve([{ key: "child", label: "Child" }]);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const rejected = createDeferred<readonly TreeNode[]>();
    const second = render(
      <TreeView
        items={[{ key: "remote", label: "Remote", hasChildren: true }]}
        loadChildren={() => rejected.promise}
        onLoadError={onLoadError}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Expand Remote" }));
    second.unmount();
    await act(async () => {
      rejected.reject(new Error("late failure"));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(onLoadError).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  test("loads multi-level (nested) lazy children and blocks cyclic moves into loaded descendants", async () => {
    const loadChildren = mock(async (node: TreeNode) => {
      if (node.key === "level-1") {
        return [{ key: "level-2", label: "Level 2", hasChildren: true }];
      }
      if (node.key === "level-2") {
        return [{ key: "level-3", label: "Level 3" }];
      }
      return [];
    });
    const onMove = mock();

    render(
      <TreeView
        items={[{ key: "level-1", label: "Level 1", hasChildren: true }]}
        loadChildren={loadChildren}
        onMove={onMove}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Level 1" }));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(screen.getByRole("treeitem", { name: "Level 2" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Expand Level 2" }));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(screen.getByRole("treeitem", { name: "Level 3" })).toBeDefined();
    expect(loadChildren).toHaveBeenCalledTimes(2);

    // Attempt cyclic drop of lazily loaded parent into its lazily loaded child via Mod+Arrow.
    const level1 = screen.getByRole("treeitem", { name: /Level 1/ });
    const level2 = screen.getByRole("treeitem", { name: /Level 2/ });
    level1.focus();
    fireEvent.pointerDown(level1, { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(document, { pointerId: 1, clientX: 10, clientY: 40 });
    const origElementFromPoint = document.elementFromPoint;
    document.elementFromPoint = () => level2;
    try {
      fireEvent.pointerMove(document, { pointerId: 1, clientX: 10, clientY: 42 });
      fireEvent.pointerUp(document, { pointerId: 1, clientX: 10, clientY: 42 });
    } finally {
      document.elementFromPoint = origElementFromPoint;
    }
    expect(onMove).not.toHaveBeenCalled();
  });

  test("Right Arrow on a still-loading expanded node does not jump to a sibling", async () => {
    const deferred = createDeferred<readonly TreeNode[]>();
    const { container } = render(
      <TreeView
        items={[
          { key: "lazy", label: "Lazy", hasChildren: true },
          { key: "sibling", label: "Sibling" },
        ]}
        loadChildren={() => deferred.promise}
      />,
    );

    const lazyItem = container.querySelector('[data-tree-key="lazy"]') as HTMLElement;
    lazyItem.focus();
    fireEvent.keyDown(lazyItem, { key: "ArrowRight" });
    // Now expanded and loading (0 child rows rendered yet).
    fireEvent.keyDown(lazyItem, { key: "ArrowRight" });
    expect(document.activeElement).toBe(lazyItem);

    await act(async () => {
      deferred.resolve([]);
      await deferred.promise;
    });
  });

  test("virtualized TreeView forwards data-density and --shin-tree-row-height", () => {
    const { container } = render(
      <TreeView
        items={[{ key: "a", label: "Alpha" }]}
        virtualized
        density="ultra"
        rowHeight={24}
        virtualHeight={200}
      />,
    );
    const tree = container.querySelector('[role="tree"]') as HTMLElement;
    expect(tree.getAttribute("data-density")).toBe("ultra");
    expect(tree.style.getPropertyValue("--shin-tree-row-height")).toBe("24px");
  });
});
