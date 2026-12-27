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

  test("matches digit shortcuts when Shift or Alt changes event.key", () => {
    const calls: string[] = [];
    renderHook(() =>
      useHotkey(["ctrl+shift+1", "alt+2"], (event) => {
        calls.push(event.key);
      }),
    );

    act(() => {
      // Shift+1 on a US keyboard: event.key is "!" but the physical key is Digit1.
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "!",
          code: "Digit1",
          ctrlKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
      // Option+2 on macOS: event.key is "™" but the physical key is Digit2.
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "™",
          code: "Digit2",
          altKey: true,
          bubbles: true,
        }),
      );
    });

    expect(calls).toEqual(["!", "™"]);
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

  test("matches unmodified punctuation shortcuts when ISO layouts require Shift", () => {
    const callback = () => {
      triggered += 1;
    };
    let triggered = 0;
    renderHook(() => useHotkey("/", callback));

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "/",
          shiftKey: true,
          bubbles: true,
        }),
      );
    });

    expect(triggered).toBe(1);
  });

  test("ignores undefined event.key (autofill), avoids non-QWERTY code mismatch, and supports '+'", () => {
    let qCount = 0;
    let plusCount = 0;
    renderHook(() => {
      useHotkey("mod+q", () => {
        qCount += 1;
      });
      useHotkey("+", () => {
        plusCount += 1;
      });
    });

    act(() => {
      const autofillEvent = new KeyboardEvent("keydown", { bubbles: true });
      Object.defineProperty(autofillEvent, "key", { value: undefined });
      window.dispatchEvent(autofillEvent);

      // Simulate French AZERTY Cmd+A (physical KeyQ).
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "a",
          code: "KeyQ",
          ctrlKey: true,
          bubbles: true,
        }),
      );

      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "+",
          bubbles: true,
        }),
      );
    });

    expect(qCount).toBe(0);
    expect(plusCount).toBe(1);
  });

  test("does not fall back to physical code for Shift+letter on non-QWERTY layouts", () => {
    let count = 0;
    renderHook(() =>
      useHotkey(["mod+shift+z", "meta+shift+z"], () => {
        count += 1;
      }),
    );

    act(() => {
      // AZERTY Cmd+Shift+W: produced key is "W" while physical code is KeyZ.
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "W",
          code: "KeyZ",
          metaKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
    });
    expect(count).toBe(0);

    act(() => {
      // AZERTY physical KeyW produces "Z": the real Cmd+Shift+Z shortcut.
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Z",
          code: "KeyW",
          metaKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
    });
    expect(count).toBe(1);
  });

  test("matches shifted punctuation and digit shortcuts when the layout requires Shift", () => {
    const calls: string[] = [];
    renderHook(() => {
      useHotkey("ctrl++", (event) => {
        calls.push(event.key);
      });
      useHotkey("ctrl+/", (event) => {
        calls.push(event.key);
      });
      useHotkey("ctrl+1", (event) => {
        calls.push(event.key);
      });
    });

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "+",
          code: "Equal",
          ctrlKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "/",
          code: "Digit7",
          ctrlKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "1",
          code: "Digit1",
          ctrlKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
    });

    expect(calls).toEqual(["+", "/", "1"]);
  });

  test("keeps explicit Shift combos requiring Shift", () => {
    let count = 0;
    renderHook(() =>
      useHotkey("ctrl+shift+/", () => {
        count += 1;
      }),
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "/",
          ctrlKey: true,
          bubbles: true,
        }),
      );
    });
    expect(count).toBe(0);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "?",
          code: "Slash",
          ctrlKey: true,
          shiftKey: true,
          bubbles: true,
        }),
      );
    });
    expect(count).toBe(1);
  });
});
