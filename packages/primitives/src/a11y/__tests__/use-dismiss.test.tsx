import { describe, expect, mock, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useDismiss } from "..";

describe("useDismiss", () => {
  test("triggers onDismiss when pressing Escape", () => {
    const onDismiss = mock();
    const targetElement = document.createElement("div");
    document.body.appendChild(targetElement);

    const ref = { current: targetElement };

    renderHook(() =>
      useDismiss({
        ref,
        onDismiss,
        escapeKey: true,
      }),
    );

    const escapeEvent = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
    });
    document.dispatchEvent(escapeEvent);

    expect(onDismiss).toHaveBeenCalledTimes(1);

    document.body.removeChild(targetElement);
  });

  test("prevents the Escape default so a parent native dialog does not cancel", () => {
    const onDismiss = mock();
    const targetElement = document.createElement("div");
    document.body.appendChild(targetElement);

    renderHook(() =>
      useDismiss({
        ref: { current: targetElement },
        onDismiss,
      }),
    );

    const escapeEvent = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(escapeEvent);

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(escapeEvent.defaultPrevented).toBe(true);

    document.body.removeChild(targetElement);
  });

  test("ignores Escape during IME composition", () => {
    const onDismiss = mock();
    const targetElement = document.createElement("div");
    document.body.appendChild(targetElement);

    renderHook(() =>
      useDismiss({
        ref: { current: targetElement },
        onDismiss,
      }),
    );

    const composingEvent = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
      isComposing: true,
    });
    document.dispatchEvent(composingEvent);

    expect(onDismiss).not.toHaveBeenCalled();
    expect(composingEvent.defaultPrevented).toBe(false);

    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(onDismiss).toHaveBeenCalledTimes(1);

    document.body.removeChild(targetElement);
  });

  test("triggers onDismiss on outside click, but ignores inside click", () => {
    const onDismiss = mock();
    const targetElement = document.createElement("div");
    const insideChild = document.createElement("span");
    targetElement.appendChild(insideChild);

    const outsideElement = document.createElement("button");
    document.body.appendChild(targetElement);
    document.body.appendChild(outsideElement);

    const ref = { current: targetElement };

    renderHook(() =>
      useDismiss({
        ref,
        onDismiss,
        outsidePress: true,
      }),
    );

    // Click inside
    const insideEvent = new PointerEvent("pointerdown", { bubbles: true });
    insideChild.dispatchEvent(insideEvent);
    expect(onDismiss).toHaveBeenCalledTimes(0);

    // Click outside
    const outsideEvent = new PointerEvent("pointerdown", { bubbles: true });
    outsideElement.dispatchEvent(outsideEvent);
    expect(onDismiss).toHaveBeenCalledTimes(1);

    document.body.removeChild(targetElement);
    document.body.removeChild(outsideElement);
  });

  test("respects ignoreRefs", () => {
    const onDismiss = mock();
    const targetElement = document.createElement("div");
    const triggerElement = document.createElement("button");
    document.body.appendChild(targetElement);
    document.body.appendChild(triggerElement);

    const ref = { current: targetElement };
    const ignoreRef = { current: triggerElement };

    renderHook(() =>
      useDismiss({
        ref,
        onDismiss,
        ignoreRefs: [ignoreRef],
      }),
    );

    // Click ignored trigger
    const triggerEvent = new PointerEvent("pointerdown", { bubbles: true });
    triggerElement.dispatchEvent(triggerEvent);
    expect(onDismiss).toHaveBeenCalledTimes(0);

    document.body.removeChild(targetElement);
    document.body.removeChild(triggerElement);
  });

  test("Escape dismisses only the most recently opened overlay", () => {
    const targetA = document.createElement("div");
    const targetB = document.createElement("div");
    const onDismissA = mock();
    const onDismissB = mock();

    const { unmount: unmountA } = renderHook(() =>
      useDismiss({ ref: { current: targetA }, onDismiss: onDismissA }),
    );
    const { unmount: unmountB } = renderHook(() =>
      useDismiss({ ref: { current: targetB }, onDismiss: onDismissB }),
    );

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(onDismissB).toHaveBeenCalledTimes(1);
    expect(onDismissA).toHaveBeenCalledTimes(0);

    unmountB();
    unmountA();
  });

  test("after the nested layer closes, Escape dismisses the parent overlay", () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const onOuter = mock();
    const onInner = mock();

    const { unmount: unmountOuter } = renderHook(() =>
      useDismiss({ ref: { current: outer }, onDismiss: onOuter }),
    );
    const { unmount: unmountInner } = renderHook(() =>
      useDismiss({ ref: { current: inner }, onDismiss: onInner }),
    );

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onInner).toHaveBeenCalledTimes(1);
    expect(onOuter).toHaveBeenCalledTimes(0);

    // Inner layer closes (unregisters), so the next Escape reaches the parent.
    unmountInner();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onOuter).toHaveBeenCalledTimes(1);

    unmountOuter();
  });

  test("pointer press inside a nested overlay does not dismiss the parent", () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const innerChild = document.createElement("span");
    inner.appendChild(innerChild);
    // Nested overlays are commonly portalled out of the parent's DOM subtree.
    document.body.append(outer, inner);

    const onOuter = mock();
    const onInner = mock();

    const { unmount: unmountOuter } = renderHook(() =>
      useDismiss({ ref: { current: outer }, onDismiss: onOuter }),
    );
    const { unmount: unmountInner } = renderHook(() =>
      useDismiss({ ref: { current: inner }, onDismiss: onInner }),
    );

    innerChild.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));

    expect(onOuter).toHaveBeenCalledTimes(0);
    expect(onInner).toHaveBeenCalledTimes(0);

    document.body.removeChild(outer);
    document.body.removeChild(inner);
    unmountInner();
    unmountOuter();
  });

  test("a nested layer with escapeKey: false does not block parent Escape dismissal", () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const onOuter = mock();
    const onInner = mock();

    const { unmount: unmountOuter } = renderHook(() =>
      useDismiss({ ref: { current: outer }, onDismiss: onOuter, escapeKey: true }),
    );
    const { unmount: unmountInner } = renderHook(() =>
      useDismiss({ ref: { current: inner }, onDismiss: onInner, escapeKey: false }),
    );

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onInner).not.toHaveBeenCalled();
    expect(onOuter).toHaveBeenCalledTimes(1);

    unmountInner();
    unmountOuter();
  });

  test("ignoreSecondaryPointerDown ignores right-click on ignoreRefs but dismisses on outside right-click or left-click on ignoreRefs", () => {
    const container = document.createElement("div");
    const trigger = document.createElement("div");
    const outside = document.createElement("div");
    document.body.append(container, trigger, outside);
    const onDismiss = mock();

    const { unmount } = renderHook(() =>
      useDismiss({
        ref: { current: container },
        ignoreRefs: [{ current: trigger }],
        ignoreSecondaryPointerDown: true,
        focusOut: true,
        onDismiss,
      }),
    );

    // Secondary (right-click) inside trigger is ignored.
    trigger.dispatchEvent(new PointerEvent("pointerdown", { button: 2, bubbles: true }));
    expect(onDismiss).toHaveBeenCalledTimes(0);

    // Secondary (right-click) outside still dismisses.
    outside.dispatchEvent(new PointerEvent("pointerdown", { button: 2, bubbles: true }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    // Primary (left-click) inside trigger dismisses when ignoreSecondaryPointerDown is true.
    trigger.dispatchEvent(new PointerEvent("pointerdown", { button: 0, bubbles: true }));
    expect(onDismiss).toHaveBeenCalledTimes(2);

    document.body.removeChild(container);
    document.body.removeChild(trigger);
    document.body.removeChild(outside);
    unmount();
  });

  test("pointer press inside a Shadow DOM inside a nested overlay does not dismiss the parent", () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const shadowButton = document.createElement("button");
    shadow.appendChild(shadowButton);
    inner.appendChild(host);
    document.body.append(outer, inner);

    const onOuter = mock();
    const onInner = mock();

    const { unmount: unmountOuter } = renderHook(() =>
      useDismiss({ ref: { current: outer }, onDismiss: onOuter }),
    );
    const { unmount: unmountInner } = renderHook(() =>
      useDismiss({ ref: { current: inner }, onDismiss: onInner }),
    );

    shadowButton.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));

    expect(onOuter).toHaveBeenCalledTimes(0);
    expect(onInner).toHaveBeenCalledTimes(0);

    document.body.removeChild(outer);
    document.body.removeChild(inner);
    unmountInner();
    unmountOuter();
  });
});
