import { describe, expect, test } from "bun:test";
import { act } from "@testing-library/react";
import { attachListenerWhenReady, observeWhenReady, resolveEventTarget } from "../attach";

describe("attach-target", () => {
  test("resolveEventTarget accepts window, elements and refs", () => {
    const element = document.createElement("button");
    expect(resolveEventTarget(undefined)).toBe(window);
    expect(resolveEventTarget(null)).toBe(window);
    expect(resolveEventTarget(element)).toBe(element);
    expect(resolveEventTarget({ current: element })).toBe(element);
    expect(resolveEventTarget({ current: null })).toBeNull();
    expect(resolveEventTarget({})).toBeNull();
  });

  test("attachListenerWhenReady attaches immediately and cleans up", () => {
    const button = document.createElement("button");
    const calls: string[] = [];
    const cleanup = attachListenerWhenReady(button, "click", () => calls.push("click"));

    button.dispatchEvent(new Event("click"));
    expect(calls).toEqual(["click"]);

    cleanup();
    button.dispatchEvent(new Event("click"));
    expect(calls).toEqual(["click"]);
  });

  test("attachListenerWhenReady retries until a late ref mounts", async () => {
    const ref: { current: HTMLElement | null } = { current: null };
    let clicks = 0;
    const cleanup = attachListenerWhenReady(ref, "click", () => {
      clicks += 1;
    });

    const button = document.createElement("button");
    ref.current = button;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });

    button.dispatchEvent(new Event("click"));
    expect(clicks).toBe(1);
    cleanup();
  });

  test("attachListenerWhenReady swaps listeners when the ref target is replaced", async () => {
    const first = document.createElement("button");
    const second = document.createElement("button");
    const ref: { current: HTMLElement | null } = { current: first };
    let clicks = 0;
    const cleanup = attachListenerWhenReady(ref, "click", () => {
      clicks += 1;
    });

    first.dispatchEvent(new Event("click"));
    expect(clicks).toBe(1);

    ref.current = second;
    const marker = document.createElement("span");
    document.body.appendChild(marker);
    await act(async () => {
      await Promise.resolve();
    });
    marker.remove();

    first.dispatchEvent(new Event("click"));
    expect(clicks).toBe(1);
    second.dispatchEvent(new Event("click"));
    expect(clicks).toBe(2);

    cleanup();
    second.dispatchEvent(new Event("click"));
    expect(clicks).toBe(2);
  });

  test("observeWhenReady runs setup/cleanup for a mounted target", () => {
    const button = document.createElement("button");
    let ready = 0;
    let cleaned = 0;

    const cleanup = observeWhenReady(
      { current: button },
      (target) => ({ target }),
      () => {
        ready += 1;
      },
      () => {
        cleaned += 1;
      },
    );

    expect(ready).toBe(1);
    cleanup();
    expect(cleaned).toBe(1);
  });

  test("observeWhenReady gives up when the target never mounts", async () => {
    let ready = 0;
    const cleanup = observeWhenReady(
      { current: null },
      (target) => target,
      () => {
        ready += 1;
      },
      () => {},
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    cleanup();
    expect(ready).toBe(0);
  });

  test("attachListenerWhenReady skips rAF and MutationObserver for direct targets", () => {
    const originalRaf = globalThis.requestAnimationFrame;
    const originalMO = globalThis.MutationObserver;
    let rafCalls = 0;
    let moCalls = 0;

    globalThis.requestAnimationFrame = (() => {
      rafCalls += 1;
      return 1;
    }) as typeof requestAnimationFrame;
    globalThis.MutationObserver = class {
      constructor() {
        moCalls += 1;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof MutationObserver;

    try {
      const cleanupWin = attachListenerWhenReady(window, "scroll", () => {});
      const cleanupUndef = attachListenerWhenReady(undefined, "keydown", () => {});
      const button = document.createElement("button");
      const cleanupEl = attachListenerWhenReady(button, "click", () => {});

      expect(rafCalls).toBe(0);
      expect(moCalls).toBe(0);

      cleanupWin();
      cleanupUndef();
      cleanupEl();
    } finally {
      globalThis.requestAnimationFrame = originalRaf;
      globalThis.MutationObserver = originalMO;
    }
  });

  test("shares one document observer and stops rAF once attached", () => {
    const originalRaf = globalThis.requestAnimationFrame;
    const originalMO = globalThis.MutationObserver;
    const queue: FrameRequestCallback[] = [];
    let rafCalls = 0;
    let moCalls = 0;
    let disconnectCalls = 0;

    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      rafCalls += 1;
      queue.push(cb);
      return rafCalls;
    }) as typeof requestAnimationFrame;
    globalThis.MutationObserver = class {
      constructor() {
        moCalls += 1;
      }
      observe() {}
      disconnect() {
        disconnectCalls += 1;
      }
    } as unknown as typeof MutationObserver;

    try {
      const firstRef = { current: document.createElement("button") };
      const secondRef = { current: document.createElement("button") };
      const cleanupFirst = attachListenerWhenReady(firstRef, "click", () => {});
      const cleanupSecond = attachListenerWhenReady(secondRef, "click", () => {});

      let iterations = 0;
      while (queue.length > 0 && iterations < 10) {
        const next = queue.shift();
        next?.(iterations * 16);
        iterations += 1;
      }

      expect(moCalls).toBe(1);
      expect(rafCalls).toBeLessThanOrEqual(2);
      expect(queue.length).toBe(0);

      cleanupFirst();
      cleanupSecond();
      expect(disconnectCalls).toBe(1);
    } finally {
      globalThis.requestAnimationFrame = originalRaf;
      globalThis.MutationObserver = originalMO;
    }
  });

  test("attachListenerWhenReady caps rAF polling for ref targets", () => {
    const originalRaf = globalThis.requestAnimationFrame;
    const queue: FrameRequestCallback[] = [];
    let rafCalls = 0;

    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      rafCalls += 1;
      queue.push(cb);
      return rafCalls;
    }) as typeof requestAnimationFrame;

    try {
      const cleanup = attachListenerWhenReady({ current: null }, "click", () => {});
      // Drain scheduled animation frames; polling must terminate at the cap.
      let iterations = 0;
      while (queue.length > 0 && iterations < 500) {
        const next = queue.shift();
        next?.(iterations * 16);
        iterations += 1;
      }
      expect(queue.length).toBe(0);
      expect(rafCalls).toBe(120);
      cleanup();
    } finally {
      globalThis.requestAnimationFrame = originalRaf;
    }
  });
});
