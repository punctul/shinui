import { describe, expect, test } from "bun:test";
import { act, fireEvent, renderHook } from "@testing-library/react";
import { useFilePicker } from "../use-file-picker";

function pendingFiles(result: { current: { open: () => Promise<File[] | null> } }) {
  let pending!: Promise<File[] | null>;
  act(() => {
    pending = result.current.open();
  });
  return pending;
}

describe("useFilePicker", () => {
  test("opens a transient input and resolves the selected files", async () => {
    const { result } = renderHook(() =>
      useFilePicker({ accept: [".expro", ".excalidraw"], multiple: true }),
    );

    const pending = pendingFiles(result);
    expect(result.current.busy).toBe(true);

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toBe(".expro,.excalidraw");
    expect(input.multiple).toBe(true);

    const file = new File(["x"], "board.expro");
    fireEvent.change(input, { target: { files: [file] } });

    const files = await pending;
    expect(files?.[0]?.name).toBe("board.expro");
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(result.current.busy).toBe(false);
  });

  test("resolves null when the dialog is cancelled", async () => {
    const { result } = renderHook(() => useFilePicker());

    const pending = pendingFiles(result);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent(input, new Event("cancel"));

    await expect(pending).resolves.toBeNull();
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });

  test("ignores a second open while the dialog is pending", async () => {
    const { result } = renderHook(() => useFilePicker());
    const first = pendingFiles(result);
    let second!: Promise<File[] | null>;
    act(() => {
      second = result.current.open();
    });

    await expect(second).resolves.toBeNull();

    fireEvent(
      document.querySelector('input[type="file"]') as HTMLInputElement,
      new Event("cancel"),
    );
    await expect(first).resolves.toBeNull();
  });

  test("resolves null when the hook unmounts while the dialog is open", async () => {
    const { result, unmount } = renderHook(() => useFilePicker());
    const pending = pendingFiles(result);

    unmount();
    await expect(pending).resolves.toBeNull();
  });
});
