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

  test("tracks reading line with distinct section positions and picks last section near bottom", async () => {
    const cleanup = mountSections(["intro", "usage", "api"]);
    const intro = document.getElementById("intro")!;
    const usage = document.getElementById("usage")!;
    const api = document.getElementById("api")!;
    const origRects = [
      intro.getBoundingClientRect,
      usage.getBoundingClientRect,
      api.getBoundingClientRect,
    ];
    intro.getBoundingClientRect = () => ({
      top: -200,
      bottom: 50,
      left: 0,
      right: 100,
      width: 100,
      height: 250,
      x: 0,
      y: -200,
      toJSON: () => {},
    });
    usage.getBoundingClientRect = () => ({
      top: 40,
      bottom: 400,
      left: 0,
      right: 100,
      width: 100,
      height: 360,
      x: 0,
      y: 40,
      toJSON: () => {},
    });
    api.getBoundingClientRect = () => ({
      top: 420,
      bottom: 900,
      left: 0,
      right: 100,
      width: 100,
      height: 480,
      x: 0,
      y: 420,
      toJSON: () => {},
    });
    try {
      const { result } = renderHook(() => useScrollSpy(["intro", "usage", "api"]));
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(result.current).toBe("usage");
    } finally {
      intro.getBoundingClientRect = origRects[0]!;
      usage.getBoundingClientRect = origRects[1]!;
      api.getBoundingClientRect = origRects[2]!;
      cleanup();
    }
  });

  test("picks up sections mounted after the effect runs", async () => {
    const { result } = renderHook(() => useScrollSpy(["intro", "usage"]));
    const makeRect = (top: number) => () => ({
      top,
      bottom: top + 300,
      left: 0,
      right: 100,
      width: 100,
      height: 300,
      x: 0,
      y: top,
      toJSON: () => {},
    });
    const intro = document.createElement("section");
    intro.id = "intro";
    intro.getBoundingClientRect = makeRect(-200);
    const usage = document.createElement("section");
    usage.id = "usage";
    usage.getBoundingClientRect = makeRect(40);
    try {
      await act(async () => {
        document.body.append(intro, usage);
        await new Promise((resolve) => setTimeout(resolve, 40));
      });
      expect(result.current).toBe("usage");
    } finally {
      intro.remove();
      usage.remove();
    }
  });

  test("ignores hidden sections and re-resolves when they are revealed", async () => {
    const cleanup = mountSections(["intro", "usage", "api"]);
    const intro = document.getElementById("intro")!;
    const usage = document.getElementById("usage")!;
    const api = document.getElementById("api")!;
    const makeRect = (top: number) => () => ({
      top,
      bottom: top + 300,
      left: 0,
      right: 100,
      width: 100,
      height: 300,
      x: 0,
      y: top,
      toJSON: () => {},
    });
    intro.getBoundingClientRect = makeRect(-200);
    usage.getBoundingClientRect = makeRect(40);
    api.getBoundingClientRect = makeRect(0);
    api.hidden = true;
    try {
      const { result } = renderHook(() => useScrollSpy(["intro", "usage", "api"]));
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(result.current).toBe("usage");

      await act(async () => {
        api.getBoundingClientRect = makeRect(40);
        api.hidden = false;
        await new Promise((resolve) => setTimeout(resolve, 40));
      });
      expect(result.current).toBe("api");
    } finally {
      cleanup();
    }
  });

  test("still tracks sections when IntersectionObserver is unavailable", async () => {
    const originalObserver = globalThis.IntersectionObserver;
    Object.defineProperty(globalThis, "IntersectionObserver", {
      value: undefined,
      configurable: true,
    });
    const cleanup = mountSections(["intro", "usage", "api"]);
    const intro = document.getElementById("intro")!;
    const usage = document.getElementById("usage")!;
    const api = document.getElementById("api")!;
    const origRects = [
      intro.getBoundingClientRect,
      usage.getBoundingClientRect,
      api.getBoundingClientRect,
    ];
    const rect = (top: number) => () => ({
      top,
      bottom: top + 300,
      left: 0,
      right: 100,
      width: 100,
      height: 300,
      x: 0,
      y: top,
      toJSON: () => {},
    });
    intro.getBoundingClientRect = rect(-200);
    usage.getBoundingClientRect = rect(40);
    api.getBoundingClientRect = rect(420);
    try {
      const { result } = renderHook(() => useScrollSpy(["intro", "usage", "api"]));
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(result.current).toBe("usage");
    } finally {
      Object.defineProperty(globalThis, "IntersectionObserver", {
        value: originalObserver,
        configurable: true,
      });
      intro.getBoundingClientRect = origRects[0]!;
      usage.getBoundingClientRect = origRects[1]!;
      api.getBoundingClientRect = origRects[2]!;
      cleanup();
    }
  });

  test("skips hidden first section and resolves percentage top rootMargin", async () => {
    const cleanup = mountSections(["intro", "usage"]);
    const intro = document.getElementById("intro")!;
    const usage = document.getElementById("usage")!;
    intro.hidden = true;
    const makeRect = (top: number) => () => ({
      top,
      bottom: top + 300,
      left: 0,
      right: 100,
      width: 100,
      height: 300,
      x: 0,
      y: top,
      toJSON: () => {},
    });
    const prevHeight = window.innerHeight;
    Object.defineProperty(window, "innerHeight", { value: 1000, configurable: true });
    intro.getBoundingClientRect = makeRect(-500);
    usage.getBoundingClientRect = makeRect(180);
    try {
      const { result } = renderHook(() =>
        useScrollSpy(["intro", "usage"], { rootMargin: "-20% 0% -60% 0%" }),
      );
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      // 20% of 1000px = 200px >= 180px, so "usage" is active (and never hidden "intro").
      expect(result.current).toBe("usage");

      usage.getBoundingClientRect = makeRect(400);
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(result.current).toBe("usage");
    } finally {
      Object.defineProperty(window, "innerHeight", { value: prevHeight, configurable: true });
      cleanup();
    }
  });
});
