import { afterEach, describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useDomOrderedIds } from "../dom-ordered-ids";

function createNode(): HTMLElement {
  const node = document.createElement("div");
  document.body.append(node);
  return node;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("useDomOrderedIds", () => {
  test("registers ids in first-seen order without nodes", () => {
    const { result } = renderHook(() => useDomOrderedIds());

    act(() => {
      result.current.register("a");
      result.current.register("b");
    });

    expect(result.current.order).toEqual(["a", "b"]);
  });

  test("a supplied node switches ordering to document order", () => {
    const first = createNode();
    const second = createNode();
    const third = createNode();
    const { result } = renderHook(() => useDomOrderedIds());

    // Register in reverse document order so only node-based sorting can pass.
    act(() => {
      result.current.register("c", third);
      result.current.register("b", second);
      result.current.register("a", first);
    });

    expect(result.current.order).toEqual(["a", "b", "c"]);
  });

  test("re-registering a node that moved re-sorts", () => {
    const first = createNode();
    const second = createNode();
    const { result } = renderHook(() => useDomOrderedIds());

    act(() => {
      result.current.register("a", first);
      result.current.register("b", second);
    });
    expect(result.current.order).toEqual(["a", "b"]);

    act(() => {
      document.body.prepend(second);
      result.current.register("b", second);
    });

    expect(result.current.order).toEqual(["b", "a"]);
  });

  test("unregister removes the id and its node", () => {
    const first = createNode();
    const { result } = renderHook(() => useDomOrderedIds());

    act(() => {
      result.current.register("a", first);
      result.current.register("b");
    });
    act(() => {
      result.current.unregister("a");
    });

    expect(result.current.order).toEqual(["b"]);
    expect(result.current.nodesRef.current.has("a")).toBe(false);
  });
});
