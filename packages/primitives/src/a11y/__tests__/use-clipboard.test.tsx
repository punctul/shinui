import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useClipboard } from "..";

describe("useClipboard", () => {
  test("copies text to clipboard and updates hasCopied state", async () => {
    let clipboardText = "";
    Object.defineProperty(window.navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          clipboardText = text;
        },
      },
      configurable: true,
      writable: true,
    });

    const { result } = renderHook(() => useClipboard({ timeout: 100 }));

    expect(result.current.hasCopied).toBe(false);
    expect(result.current.error).toBe(null);

    let success = false;
    await act(async () => {
      success = await result.current.copy("Hello ShinUI");
    });

    expect(success).toBe(true);
    expect(clipboardText).toBe("Hello ShinUI");
    expect(result.current.hasCopied).toBe(true);

    // Wait for auto-reset timeout
    await act(async () => {
      await new Promise((r) => setTimeout(r, 120));
    });

    expect(result.current.hasCopied).toBe(false);
  });

  test("reset manually clears hasCopied state", async () => {
    Object.defineProperty(window.navigator, "clipboard", {
      value: {
        writeText: async () => {},
      },
      configurable: true,
      writable: true,
    });

    const { result } = renderHook(() => useClipboard({ timeout: 1000 }));

    await act(async () => {
      await result.current.copy("Test reset");
    });

    expect(result.current.hasCopied).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.hasCopied).toBe(false);
  });
});
