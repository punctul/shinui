import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useToggle } from "..";

describe("useToggle", () => {
  test("toggles boolean value and supports forced values", () => {
    const { result } = renderHook(() => useToggle(false));

    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1](); // toggle()
    });
    expect(result.current[0]).toBe(true);

    act(() => {
      result.current[1](); // toggle()
    });
    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1](true); // force true
    });
    expect(result.current[0]).toBe(true);

    act(() => {
      result.current[2](false); // setValue(false)
    });
    expect(result.current[0]).toBe(false);
  });
});
