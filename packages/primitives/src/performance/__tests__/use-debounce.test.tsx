import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useDebounce, useDebouncedCallback } from "..";

describe("useDebounce & useDebouncedCallback", () => {
  test("debounces values until delay passes", async () => {
    let value = "initial";
    const { result, rerender } = renderHook(({ val }) => useDebounce(val, 50), {
      initialProps: { val: value },
    });

    expect(result.current).toBe("initial");

    // Fast update
    value = "updated-1";
    rerender({ val: value });
    expect(result.current).toBe("initial");

    // Another fast update
    value = "updated-2";
    rerender({ val: value });
    expect(result.current).toBe("initial");

    // Wait for debounce timer
    await act(async () => {
      await new Promise((r) => setTimeout(r, 70));
    });

    expect(result.current).toBe("updated-2");
  });

  test("debounces callback execution with cancel and flush support", async () => {
    const fn = mock();
    const { result } = renderHook(() => useDebouncedCallback(fn, 50));

    act(() => {
      result.current("call 1");
      result.current("call 2");
    });

    expect(fn).toHaveBeenCalledTimes(0);

    // Test flush
    act(() => {
      result.current.flush();
    });

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("call 2");

    // Test cancel
    act(() => {
      result.current("call 3");
      result.current.cancel();
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 70));
    });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test("preserves re-entrant calls triggered inside flush()", async () => {
    const calls: string[] = [];
    const { result } = renderHook(() =>
      useDebouncedCallback((val: string) => {
        calls.push(val);
        if (val === "first") result.current("second");
      }, 30),
    );

    act(() => {
      result.current("first");
      result.current.flush();
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(calls).toEqual(["first", "second"]);
  });
});
