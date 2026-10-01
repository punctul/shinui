import { describe, expect, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useMounted } from "..";

describe("useMounted", () => {
  test("is true on the client after mounting and stable across re-renders", () => {
    const { result, rerender } = renderHook(() => useMounted());
    expect(result.current).toBe(true);

    rerender();
    expect(result.current).toBe(true);
  });
});
