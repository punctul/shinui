import { describe, expect, mock, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import type { RefObject } from "react";
import { useNativeDialog } from "../use-native-dialog";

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
});
