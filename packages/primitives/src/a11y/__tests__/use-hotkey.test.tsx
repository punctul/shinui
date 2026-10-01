import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useHotkey } from "..";

describe("useHotkey", () => {
  test("triggers callback on matching shortcut", () => {
    let triggered = false;
    renderHook(() =>
      useHotkey("shift+a", () => {
        triggered = true;
      }),
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "a",
          shiftKey: true,
          bubbles: true,
        }),
      );
    });

    expect(triggered).toBe(true);
  });

  test("ignores hotkey when typing in input unless enableInInputs is true", () => {
    let count = 0;
    renderHook(() =>
      useHotkey("enter", () => {
        count++;
      }),
    );

    const input = document.createElement("input");
    document.body.appendChild(input);

    act(() => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
        }),
      );
    });

    expect(count).toBe(0);

    document.body.removeChild(input);
  });
});
