import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useControllableState } from "..";

describe("useControllableState", () => {
  test("works in uncontrolled mode with defaultValue", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: "initial" }));

    expect(result.current[0]).toBe("initial");

    act(() => {
      result.current[1]("updated");
    });

    expect(result.current[0]).toBe("updated");
  });

  test("works with defaultValue as lazy initializer function", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: () => 42 }));

    expect(result.current[0]).toBe(42);
  });

  test("works in controlled mode", () => {
    const onChange = mock();
    let controlledValue = "controlled";

    const { result, rerender } = renderHook(
      ({ val }) =>
        useControllableState({
          value: val,
          onChange,
        }),
      { initialProps: { val: controlledValue } },
    );

    expect(result.current[0]).toBe("controlled");

    act(() => {
      result.current[1]("new-value");
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("new-value");
    // In controlled mode, value doesn't change until parent re-renders with new prop
    expect(result.current[0]).toBe("controlled");

    controlledValue = "new-value";
    rerender({ val: controlledValue });
    expect(result.current[0]).toBe("new-value");
  });

  test("supports updater function in setValue", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 10 }));

    act(() => {
      result.current[1]((prev) => prev + 5);
    });

    expect(result.current[0]).toBe(15);
  });

  test("composes same-tick functional updates instead of dropping them", () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 0 }));

    act(() => {
      result.current[1]((prev) => prev + 1);
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(2);
  });

  test("keeps the setter referentially stable across value changes", () => {
    const { result, rerender } = renderHook(
      ({ val }) => useControllableState({ value: val, onChange: () => {} }),
      { initialProps: { val: "a" } },
    );

    const firstSetter = result.current[1];
    rerender({ val: "b" });
    expect(result.current[1]).toBe(firstSetter);
  });

  test("stays controlled when a controlled value becomes undefined (clearable value)", () => {
    const onChange = mock();
    const { result, rerender } = renderHook(
      ({ val }: { val?: string | undefined }) =>
        useControllableState<string | undefined>({
          value: val,
          defaultValue: "fallback",
          onChange,
        }),
      { initialProps: { val: "selected" } as { val?: string | undefined } },
    );

    expect(result.current[0]).toBe("selected");

    act(() => {
      result.current[1](undefined);
    });
    expect(onChange).toHaveBeenCalledWith(undefined);

    // The parent clears the value: the hook must expose undefined instead of
    // falling back to the uncontrolled default.
    rerender({ val: undefined });
    expect(result.current[0]).toBeUndefined();
  });

  test("supports an explicit isControlled flag for initially undefined values", () => {
    const onChange = mock();
    const { result } = renderHook(() =>
      useControllableState<string | undefined>({
        value: undefined,
        defaultValue: "fallback",
        onChange,
        isControlled: true,
      }),
    );

    expect(result.current[0]).toBeUndefined();

    act(() => {
      result.current[1]("next");
    });
    expect(onChange).toHaveBeenCalledWith("next");
    expect(result.current[0]).toBeUndefined();
  });

  test("warns when switching from uncontrolled to controlled mode", () => {
    const originalWarn = console.warn;
    const warnMock = mock();
    console.warn = warnMock;

    try {
      const { rerender } = renderHook(
        ({ val }: { val?: string | undefined }) =>
          useControllableState({
            defaultValue: "initial",
            value: val,
          }),
        { initialProps: { val: undefined } as { val?: string | undefined } },
      );

      expect(warnMock).not.toHaveBeenCalled();

      // Switch to controlled
      rerender({ val: "now-controlled" });
      expect(warnMock).toHaveBeenCalledTimes(1);
    } finally {
      console.warn = originalWarn;
    }
  });

  test("composes same-tick updates while controlled", () => {
    const onChange = mock();
    const { result } = renderHook(() => useControllableState({ value: ["x"], onChange }));
    act(() => {
      result.current[1]((prev) => [...prev, "a"]);
      result.current[1]((prev) => [...prev, "b"]);
    });
    expect(onChange).toHaveBeenLastCalledWith(["x", "a", "b"]);
  });

  test("reports a rejected controlled change again on the next tick", async () => {
    const onChange = mock();
    const { result } = renderHook(() => useControllableState({ value: 1, onChange }));
    await act(async () => result.current[1](2));
    await act(async () => result.current[1](2));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test("does not double-fire onChange on same-tick no-op controlled updates", () => {
    const onChange = mock();
    const { result } = renderHook(() => useControllableState({ value: 1, onChange }));
    act(() => {
      result.current[1]((prev) => prev + 1);
      result.current[1]((prev) => prev);
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  test("restores latestValueRef when a controlled onChange throws", async () => {
    let shouldThrow = true;
    const onChange = mock((next: number) => {
      if (shouldThrow) throw new Error("boom");
      return next;
    });
    const { result } = renderHook(() => useControllableState({ value: 1, onChange }));
    await act(async () => {
      expect(() => result.current[1](2)).toThrow("boom");
    });
    shouldThrow = false;
    await act(async () => {
      result.current[1]((prev) => prev + 1);
    });
    expect(onChange).toHaveBeenLastCalledWith(2);
  });
});
