import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useItemCollection } from "..";

interface Meta {
  label: string;
}

describe("useItemCollection", () => {
  test("registers items in first-seen order", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());

    act(() => {
      result.current.registerItem("a", { label: "A" });
      result.current.registerItem("b", { label: "B" });
    });

    expect(result.current.orderedIds).toEqual(["a", "b"]);
    expect(result.current.getItem("a")).toEqual({ label: "A" });
  });

  test("updating metadata does not change position", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());

    act(() => {
      result.current.registerItem("a", { label: "A" });
      result.current.registerItem("b", { label: "B" });
    });
    act(() => {
      result.current.registerItem("a", { label: "A2" });
    });

    expect(result.current.orderedIds).toEqual(["a", "b"]);
    expect(result.current.getItem("a")).toEqual({ label: "A2" });
  });

  test("unregister cleanup removes the item and its order entry", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());

    let unregister: () => void = () => {};
    act(() => {
      result.current.registerItem("a", { label: "A" });
      unregister = result.current.registerItem("b", { label: "B" });
    });

    act(() => {
      unregister();
    });

    expect(result.current.orderedIds).toEqual(["a"]);
    expect(result.current.getItem("b")).toBeUndefined();
  });

  test("unregisterItem removes by id", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());

    act(() => {
      result.current.registerItem("a", { label: "A" });
    });
    act(() => {
      result.current.unregisterItem("a");
    });

    expect(result.current.orderedIds).toEqual([]);
    expect(result.current.items.size).toBe(0);
  });
});

describe("useItemCollection node re-registration", () => {
  test("registerNode attaches nodes and re-sorts without changing item metadata", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());
    const nodeA = document.createElement("div");
    const nodeB = document.createElement("div");
    // Visual order: B then A.
    document.body.append(nodeB, nodeA);

    act(() => {
      result.current.registerItem("a", { label: "A" });
      result.current.registerItem("b", { label: "B" });
    });
    expect(result.current.orderedIds).toEqual(["a", "b"]);

    act(() => {
      result.current.registerNode("a", nodeA);
      result.current.registerNode("b", nodeB);
    });

    expect(result.current.orderedIds).toEqual(["b", "a"]);
    expect(result.current.getItem("a")).toEqual({ label: "A" });

    nodeA.remove();
    nodeB.remove();
  });
});

describe("useItemCollection DOM order", () => {
  test("sorts items by live DOM position when nodes are provided", () => {
    const { result } = renderHook(() => useItemCollection<Meta>());
    const nodeA = document.createElement("div");
    const nodeB = document.createElement("div");
    // Visual order: B then A.
    document.body.append(nodeB, nodeA);

    act(() => {
      result.current.registerItem("a", { label: "A" }, nodeA);
      result.current.registerItem("b", { label: "B" }, nodeB);
    });

    expect(result.current.orderedIds).toEqual(["b", "a"]);

    nodeA.remove();
    nodeB.remove();
  });
});
