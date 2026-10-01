import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useMergedRefs } from "..";

describe("useMergedRefs", () => {
  test("returns a stable callback identity across renders", () => {
    const refA = { current: null as HTMLElement | null };
    const { result, rerender } = renderHook(({ refs }) => useMergedRefs<HTMLElement>(...refs), {
      initialProps: {
        refs: [refA] as Array<{ current: HTMLElement | null }>,
      },
    });

    const first = result.current;
    rerender({ refs: [refA] });
    rerender({ refs: [refA, { current: null }] });

    // A changing identity would force React to detach/re-attach the refs.
    expect(result.current).toBe(first);
  });

  test("assigns the node to every ref and clears them on cleanup", () => {
    const refA = { current: null as HTMLElement | null };
    let fnValue: HTMLElement | null = null;

    const { result } = renderHook(() =>
      useMergedRefs<HTMLElement>(refA, (node) => {
        fnValue = node;
      }),
    );

    const node = document.createElement("div");
    let cleanup: (() => void) | undefined;

    act(() => {
      cleanup = result.current(node) as (() => void) | undefined;
    });

    expect(refA.current).toBe(node);
    expect(fnValue === node).toBe(true);

    act(() => {
      cleanup?.();
    });

    expect(refA.current).toBeNull();
    expect(fnValue === null).toBe(true);
  });
});
