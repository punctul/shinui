import { describe, expect, mock, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import type { RefObject } from "react";
import { useNativeDialog, useTopModalDialog } from "../use-native-dialog";

function createDialogRef(withAutoFocus = false): {
  dialog: HTMLDialogElement;
  ref: RefObject<HTMLDialogElement | null>;
} {
  const dialog = document.createElement("dialog");
  if (withAutoFocus) {
    const target = document.createElement("button");
    target.setAttribute("data-autofocus", "true");
    dialog.appendChild(target);
  }
  document.body.appendChild(dialog);
  return { dialog, ref: { current: dialog } };
}

describe("useNativeDialog", () => {
  test("opens with showModal and closes when `open` turns false", () => {
    const { dialog, ref } = createDialogRef();

    const { rerender } = renderHook(({ open }) => useNativeDialog(open, ref), {
      initialProps: { open: false },
    });
    expect(dialog.open).toBe(false);

    rerender({ open: true });
    expect(dialog.open).toBe(true);

    rerender({ open: false });
    expect(dialog.open).toBe(false);

    dialog.remove();
  });

  test("focuses the [data-autofocus] marker after showModal", () => {
    const { dialog, ref } = createDialogRef(true);

    renderHook(() => useNativeDialog(true, ref));

    expect(document.activeElement).toBe(dialog.querySelector("[data-autofocus]"));

    dialog.remove();
  });

  test("invokes onClose when the dialog fires a native close event", () => {
    const { dialog, ref } = createDialogRef();
    const onClose = mock();

    renderHook(() => useNativeDialog(false, ref, onClose));

    dialog.dispatchEvent(new Event("close"));
    expect(onClose).toHaveBeenCalledTimes(1);

    dialog.remove();
  });

  test("tracks the topmost open modal dialog and cleans up on unmount", () => {
    const first = createDialogRef();
    const second = createDialogRef();
    const { result: topResult } = renderHook(() => useTopModalDialog());

    const h1 = renderHook(() => useNativeDialog(true, first.ref));
    expect(topResult.current).toBe(first.dialog);

    const h2 = renderHook(() => useNativeDialog(true, second.ref));
    expect(topResult.current).toBe(second.dialog);

    h2.unmount();
    expect(second.dialog.open).toBe(false);
    expect(topResult.current).toBe(first.dialog);

    h1.unmount();
    expect(first.dialog.open).toBe(false);
    expect(topResult.current).toBeNull();

    first.dialog.remove();
    second.dialog.remove();
  });

  test("ignores stale close events after rapid true -> false -> true reopen", () => {
    let closeCalls = 0;
    const dialog = document.createElement("dialog");
    dialog.showModal = () => {
      dialog.setAttribute("open", "");
    };
    dialog.close = () => {
      dialog.removeAttribute("open");
    };
    document.body.appendChild(dialog);
    const ref = { current: dialog };

    const { rerender } = renderHook(
      ({ open }: { open: boolean }) =>
        useNativeDialog(open, ref, () => {
          closeCalls += 1;
        }),
      { initialProps: { open: true } },
    );

    rerender({ open: false });
    rerender({ open: true });
    expect(dialog.open).toBe(true);

    // Delayed native close event from the earlier close() call arrives now.
    dialog.dispatchEvent(new Event("close"));
    expect(closeCalls).toBe(0);
    expect(dialog.open).toBe(true);

    dialog.remove();
  });
});
