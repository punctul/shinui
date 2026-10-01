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
});
