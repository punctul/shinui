import { describe, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { useSwipeDismiss } from "../hooks/use-swipe-dismiss";

interface SwipeTargetProps {
  onDismiss: () => void;
  onDragFrame?: (el: HTMLElement, delta: number, axis: "x" | "y") => void;
  exitMs?: number;
}

function SwipeTarget({ onDismiss, onDragFrame, exitMs = 20 }: SwipeTargetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { handlers } = useSwipeDismiss({
    enabled: true,
    targetRef: ref,
    axis: "x",
    direction: "positive",
    thresholdPx: 100,
    exitMs,
    dismissedAttr: "data-dismissed",
    onDragFrame: onDragFrame ?? (() => {}),
    onCommitExit: (el) => {
      el.style.translate = "100% 0";
    },
    onResetStyles: (el) => {
      el.style.translate = "";
    },
    onDismiss,
  });
  return <div data-testid="swipe-target" ref={ref} {...handlers} />;
}

function setupTarget(onDismiss: () => void, props: Partial<SwipeTargetProps> = {}) {
  render(<SwipeTarget onDismiss={onDismiss} {...props} />);
  const target = screen.getByTestId("swipe-target");
  target.setPointerCapture = mock();
  target.hasPointerCapture = () => true;
  target.releasePointerCapture = mock();
  return target;
}

describe("useSwipeDismiss", () => {
  test("ignores non-primary mouse buttons", async () => {
    const onDismiss = mock();
    const target = setupTarget(onDismiss);

    await act(async () => {
      fireEvent.pointerDown(target, {
        pointerType: "mouse",
        button: 2,
        pointerId: 1,
        clientX: 100,
        clientY: 100,
      });
      fireEvent.pointerMove(target, {
        pointerType: "mouse",
        pointerId: 1,
        clientX: 260,
        clientY: 100,
      });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(target, {
        pointerType: "mouse",
        pointerId: 1,
        clientX: 260,
        clientY: 100,
      });
      await new Promise((resolve) => setTimeout(resolve, 40));
    });

    expect(onDismiss).not.toHaveBeenCalled();
    expect(target.getAttribute("data-dismissed")).toBeNull();
  });

  test("tracks the initiating pointerId and ignores other pointers", async () => {
    const onDismiss = mock();
    const onDragFrame = mock((_el: HTMLElement, _delta: number, _axis: "x" | "y") => {});
    const target = setupTarget(onDismiss, { onDragFrame });

    await act(async () => {
      fireEvent.pointerDown(target, {
        pointerType: "mouse",
        button: 0,
        pointerId: 1,
        clientX: 100,
        clientY: 100,
      });
      // Overlapping pointerdown, move, cancel, and up must not hijack the drag.
      fireEvent.pointerDown(target, {
        pointerType: "touch",
        pointerId: 2,
        clientX: 0,
        clientY: 100,
      });
      fireEvent.pointerMove(target, { pointerId: 2, clientX: 500, clientY: 100 });
      fireEvent.pointerCancel(target, { pointerId: 2 });
      fireEvent.pointerUp(target, { pointerId: 2, clientX: 500, clientY: 100 });
      fireEvent.pointerMove(target, { pointerId: 1, clientX: 120, clientY: 100 });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(target, { pointerId: 1, clientX: 120, clientY: 100 });
      await new Promise((resolve) => setTimeout(resolve, 40));
    });

    expect(onDismiss).not.toHaveBeenCalled();
    const calls = onDragFrame.mock.calls as unknown as Array<[HTMLElement, number, "x" | "y"]>;
    expect(calls).toHaveLength(1);
    expect(calls[0]?.[1]).toBe(20);
  });

  test("ignores a new pointerdown while an exit animation is pending", async () => {
    const onDismiss = mock();
    const onDragFrame = mock((_el: HTMLElement, _delta: number, _axis: "x" | "y") => {});
    const target = setupTarget(onDismiss, { onDragFrame, exitMs: 60 });

    await act(async () => {
      fireEvent.pointerDown(target, {
        pointerType: "mouse",
        button: 0,
        pointerId: 1,
        clientX: 100,
        clientY: 100,
      });
      fireEvent.pointerMove(target, {
        pointerType: "mouse",
        pointerId: 1,
        clientX: 260,
        clientY: 100,
      });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(target, {
        pointerType: "mouse",
        pointerId: 1,
        clientX: 260,
        clientY: 100,
      });
    });

    await act(async () => {
      fireEvent.pointerDown(target, {
        pointerType: "touch",
        pointerId: 2,
        clientX: 0,
        clientY: 100,
      });
      fireEvent.pointerMove(target, { pointerId: 2, clientX: 400, clientY: 100 });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    });
    expect(onDragFrame).toHaveBeenCalledTimes(1);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 80));
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
