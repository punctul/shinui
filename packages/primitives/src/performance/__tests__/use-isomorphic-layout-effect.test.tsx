import { describe, expect, it } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useIsomorphicLayoutEffect } from "../use-isomorphic-layout-effect";

describe("useIsomorphicLayoutEffect", () => {
  it("executes effect callback on client environment", () => {
    let executed = false;
    renderHook(() => {
      useIsomorphicLayoutEffect(() => {
        executed = true;
      }, []);
    });
    expect(executed).toBe(true);
  });
});
