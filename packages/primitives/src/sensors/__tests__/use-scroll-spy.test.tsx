import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useScrollSpy } from "../use-scroll-spy";

function mountSections(ids: string[]) {
  for (const id of ids) {
    const element = document.createElement("section");
    element.id = id;
    document.body.append(element);
  }
  return () => {
    for (const id of ids) {
      document.getElementById(id)?.remove();
    }
  };
}

describe("useScrollSpy", () => {
  test("returns the first id before any intersection data arrives", () => {
    const cleanup = mountSections(["intro", "usage", "api"]);
    try {
      const { result } = renderHook(() => useScrollSpy(["intro", "usage", "api"]));
      expect(result.current).toBe("intro");
    } finally {
      cleanup();
    }
  });

  test("resolves the active section in document order once the observer fires", async () => {
    const cleanup = mountSections(["intro", "usage", "api"]);
    try {
      const { result } = renderHook(() => useScrollSpy(["intro", "usage", "api"]));

      // The test-setup IntersectionObserver mock reports every observed
      // element as intersecting on the next tick; the spy must pick the first
      // id in document order, not the last event.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });

      expect(result.current).toBe("intro");
    } finally {
      cleanup();
    }
  });

  test("returns null for an empty id list and tolerates missing elements", async () => {
    const { result } = renderHook(() => useScrollSpy([]));
    expect(result.current).toBeNull();

    const { result: missing } = renderHook(() => useScrollSpy(["ghost-section"]));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(missing.current).toBe("ghost-section");
  });
});
