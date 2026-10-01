import { observeWhenReady } from "@punctul/shared/dom";
import { type RefObject, useEffect, useRef } from "react";

/**
 * Synchronizes declarative `open` state with a native HTML `<dialog>` element
 * (`showModal()` / `close()`), with an attribute fallback for older engines.
 * `onClose` keeps React state in sync with any native close (Escape handled by
 * the consumer's `cancel` listener, `form method="dialog"`, `dialog.close()`).
 * Initial focus honors a `[data-autofocus]` marker because React's `autoFocus`
 * is a no-op when the dialog is closed at mount.
 *
 * Waits for the dialog to mount (it may be conditionally rendered) before
 * syncing, so a late-mounted `<dialog>` still opens.
 */
export function useNativeDialog(
  open: boolean,
  ref: RefObject<HTMLDialogElement | null>,
  onClose?: () => void,
): void {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    let suppressProgrammaticClose = false;
    let suppressTimer: ReturnType<typeof setTimeout> | null = null;

    const handleClose = () => {
      if (suppressProgrammaticClose) {
        suppressProgrammaticClose = false;
        return;
      }
      onCloseRef.current?.();
    };

    const sync = (dialog: HTMLDialogElement) => {
      if (open && !dialog.open) {
        suppressProgrammaticClose = false;
        if (typeof dialog.showModal === "function") {
          if (!dialog.isConnected) return;
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }

        const autoFocusTarget = dialog.querySelector<HTMLElement>("[data-autofocus]");
        if (autoFocusTarget) {
          autoFocusTarget.focus();
        }
      } else if (!open && dialog.open) {
        suppressProgrammaticClose = true;
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
        suppressTimer = setTimeout(() => {
          suppressTimer = null;
          suppressProgrammaticClose = false;
        }, 0);
      }
    };

    const stop = observeWhenReady<HTMLDialogElement>(
      ref,
      (target) => target as HTMLDialogElement,
      (dialog) => {
        dialog.addEventListener("close", handleClose);
        sync(dialog);
      },
      (dialog) => dialog.removeEventListener("close", handleClose),
    );

    return () => {
      if (suppressTimer !== null) clearTimeout(suppressTimer);
      stop();
    };
  }, [open, ref]);
}
