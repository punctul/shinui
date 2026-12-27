import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { getRovingKeyMove, useRovingFocus } from "..";

function keydown(key: string): KeyboardEvent {
  return { key, preventDefault: () => {} } as unknown as KeyboardEvent;
}

describe("getRovingKeyMove", () => {
  test("maps list orientations to single-step moves", () => {
    expect(getRovingKeyMove("ArrowDown", { orientation: "vertical" })).toEqual({
      type: "delta",
      delta: 1,
    });
    expect(getRovingKeyMove("ArrowUp", { orientation: "vertical" })).toEqual({
      type: "delta",
      delta: -1,
    });
    expect(getRovingKeyMove("ArrowLeft", { orientation: "vertical" })).toBeNull();
    expect(getRovingKeyMove("Home", { orientation: "horizontal" })).toEqual({
      type: "home",
    });
    expect(getRovingKeyMove("End", { orientation: "horizontal" })).toEqual({
      type: "end",
    });
  });

  test("maps grid orientation to strided moves and row bounds", () => {
    const options = { orientation: "grid" as const, columns: 7 };
    expect(getRovingKeyMove("ArrowLeft", options)).toEqual({
      type: "delta",
      delta: -1,
    });
    expect(getRovingKeyMove("ArrowRight", options)).toEqual({
      type: "delta",
      delta: 1,
    });
    expect(getRovingKeyMove("ArrowUp", options)).toEqual({
      type: "delta",
      delta: -7,
      gridVertical: true,
    });
    expect(getRovingKeyMove("ArrowDown", options)).toEqual({
      type: "delta",
      delta: 7,
      gridVertical: true,
    });
    expect(getRovingKeyMove("Home", options)).toEqual({ type: "row-home" });
    expect(getRovingKeyMove("End", options)).toEqual({ type: "row-end" });
    expect(getRovingKeyMove("PageUp", options)).toBeNull();
  });
});

describe("useRovingFocus (grid and virtual modes)", () => {
  test("grid mode strides by columns and jumps to row bounds", () => {
    const { result } = renderHook(() =>
      useRovingFocus({ itemCount: 20, orientation: "grid", columns: 5 }),
    );

    act(() => {
      result.current.getItemProps(2).onKeyDown(keydown("ArrowDown"));
    });
    expect(result.current.focusedIndex).toBe(7);

    act(() => {
      result.current.getItemProps(7).onKeyDown(keydown("ArrowUp"));
    });
    expect(result.current.focusedIndex).toBe(2);

    act(() => {
      result.current.getItemProps(2).onKeyDown(keydown("End"));
    });
    expect(result.current.focusedIndex).toBe(4);

    act(() => {
      result.current.getItemProps(4).onKeyDown(keydown("Home"));
    });
    expect(result.current.focusedIndex).toBe(0);
  });

  test("grid row-end clamps at the final partial row", () => {
    const { result } = renderHook(() =>
      useRovingFocus({ itemCount: 12, orientation: "grid", columns: 5 }),
    );

    act(() => {
      result.current.getItemProps(10).onKeyDown(keydown("End"));
    });
    expect(result.current.focusedIndex).toBe(11);
  });

  test("grid vertical arrows stay in column on a partial last row", () => {
    const clamped = renderHook(() =>
      useRovingFocus({
        itemCount: 12,
        orientation: "grid",
        columns: 5,
        loop: false,
        defaultFocusedIndex: 7,
      }),
    );
    act(() => {
      clamped.result.current.getItemProps(7).onKeyDown(keydown("ArrowDown"));
    });
    expect(clamped.result.current.focusedIndex).toBe(7);

    const wrapped = renderHook(() =>
      useRovingFocus({
        itemCount: 12,
        orientation: "grid",
        columns: 5,
        loop: true,
        defaultFocusedIndex: 10,
      }),
    );
    act(() => {
      wrapped.result.current.getItemProps(10).onKeyDown(keydown("ArrowDown"));
    });
    expect(wrapped.result.current.focusedIndex).toBe(10);

    const up = renderHook(() =>
      useRovingFocus({
        itemCount: 12,
        orientation: "grid",
        columns: 5,
        loop: true,
        defaultFocusedIndex: 3,
      }),
    );
    act(() => {
      up.result.current.getItemProps(3).onKeyDown(keydown("ArrowUp"));
    });
    expect(up.result.current.focusedIndex).toBe(3);

    const full = renderHook(() =>
      useRovingFocus({
        itemCount: 20,
        orientation: "grid",
        columns: 5,
        defaultFocusedIndex: 7,
      }),
    );
    act(() => {
      full.result.current.getItemProps(7).onKeyDown(keydown("ArrowDown"));
    });
    expect(full.result.current.focusedIndex).toBe(12);
  });

  test("virtual mode moves the active index without DOM focus", () => {
    const parent = document.createElement("div");
    document.body.appendChild(parent);
    const node = document.createElement("button");
    parent.appendChild(node);

    const { result } = renderHook(() => useRovingFocus({ itemCount: 3, focusMode: "virtual" }));

    act(() => {
      const props = result.current.getItemProps(0);
      props.ref(node);
      props.onKeyDown(keydown("ArrowDown"));
    });

    expect(result.current.focusedIndex).toBe(1);
    expect(document.activeElement).not.toBe(node);
  });
});
