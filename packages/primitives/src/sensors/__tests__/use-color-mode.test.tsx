import { beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useColorMode } from "../use-color-mode";

describe("useColorMode", () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Plain-string storage (not JSON) so blocking pre-hydration scripts can
    // read the choice with `getItem` alone.
    window.localStorage.setItem("shinui-color-mode", "dark");
  });

  test("adopts the stored choice and resolves it directly", () => {
    const { result } = renderHook(() => useColorMode());

    expect(result.current.mode).toBe("dark");
    expect(result.current.resolvedMode).toBe("dark");
  });

  test("resolves the system preference while unstored or set to system", () => {
    window.localStorage.removeItem("shinui-color-mode");
    // test-setup mocks matchMedia with matches: false → system resolves light.
    const { result } = renderHook(() => useColorMode());

    expect(result.current.mode).toBe("system");
    expect(result.current.resolvedMode).toBe("light");
  });

  test("falls back to the default mode on unknown stored values", () => {
    window.localStorage.setItem("shinui-color-mode", "purple");
    const { result } = renderHook(() => useColorMode());

    expect(result.current.mode).toBe("system");
  });

  test("persists a concrete choice as a plain string and resolves it", () => {
    const { result } = renderHook(() => useColorMode());

    act(() => {
      result.current.setMode("dark");
    });

    expect(result.current.mode).toBe("dark");
    expect(result.current.resolvedMode).toBe("dark");
    expect(window.localStorage.getItem("shinui-color-mode")).toBe("dark");
  });

  test("updates in memory when localStorage is unavailable", () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
    try {
      const { result } = renderHook(() => useColorMode());
      expect(result.current.mode).toBe("system");

      act(() => {
        result.current.setMode("dark");
      });
      expect(result.current.mode).toBe("dark");
      expect(result.current.resolvedMode).toBe("dark");
    } finally {
      if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
    }
  });

  test("honors a custom storage key and default mode", () => {
    const { result } = renderHook(() =>
      useColorMode({ storageKey: "shinui-theme", defaultMode: "light" }),
    );

    expect(result.current.mode).toBe("light");
    expect(result.current.resolvedMode).toBe("light");
  });
});
