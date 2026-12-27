import { observeWhenReady } from "@punctul/shared/dom";
import { type RefObject, useEffect, useRef, useSyncExternalStore } from "react";

const openModalDialogs: HTMLDialogElement[] = [];
const modalStackListeners = new Set<() => void>();

function notifyModalStack(): void {
  for (const listener of modalStackListeners) listener();
}

function subscribeModalStack(listener: () => void): () => void {
  modalStackListeners.add(listener);
  return () => {
    modalStackListeners.delete(listener);
  };
}

function getTopModalDialog(): HTMLDialogElement | null {
  return openModalDialogs.length > 0
    ? (openModalDialogs[openModalDialogs.length - 1] ?? null)
    : null;
}

function pushModalDialog(dialog: HTMLDialogElement): void {
  const existing = openModalDialogs.indexOf(dialog);
  if (existing !== -1) openModalDialogs.splice(existing, 1);
  openModalDialogs.push(dialog);
  notifyModalStack();
}

function removeModalDialog(dialog: HTMLDialogElement): void {
  const existing = openModalDialogs.indexOf(dialog);
  if (existing === -1) return;
  openModalDialogs.splice(existing, 1);
  notifyModalStack();
}

/**
 * Returns the topmost currently open modal `<dialog>` element managed by
 * `useNativeDialog`, or `null` when none are open. Used by global top-layer
 * surfaces (such as `<Toaster>`) so they remain visible and interactive while
 * a modal dialog makes the rest of the document inert.
 */
export function useTopModalDialog(): HTMLDialogElement | null {
  return useSyncExternalStore(subscribeModalStack, getTopModalDialog, () => null);
}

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
  const pendingProgrammaticClosesRef = useRef(0);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    let currentDialog: HTMLDialogElement | null = null;

    const handleClose = () => {
      // A rapid true → false → true toggle can deliver a stale queued `close`
      // event after `showModal()` already re-opened the dialog. Ignore it.
      if (currentDialog?.open) {
        if (pendingProgrammaticClosesRef.current > 0) {
          pendingProgrammaticClosesRef.current -= 1;
        }
        return;
      }
      if (currentDialog) removeModalDialog(currentDialog);
      if (pendingProgrammaticClosesRef.current > 0) {
        pendingProgrammaticClosesRef.current -= 1;
        return;
      }
      onCloseRef.current?.();
    };

    const sync = (dialog: HTMLDialogElement) => {
      if (open && !dialog.open) {
        if (typeof dialog.showModal === "function") {
          if (!dialog.isConnected) return;
          dialog.showModal();
          pushModalDialog(dialog);
        } else {
          dialog.setAttribute("open", "");
          pushModalDialog(dialog);
        }

        const autoFocusTarget = dialog.querySelector<HTMLElement>("[data-autofocus]");
        if (autoFocusTarget) {
          autoFocusTarget.focus();
        }
      } else if (open && dialog.open) {
        pushModalDialog(dialog);
      } else if (!open && dialog.open) {
        pendingProgrammaticClosesRef.current += 1;
        removeModalDialog(dialog);
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          pendingProgrammaticClosesRef.current = Math.max(
            0,
            pendingProgrammaticClosesRef.current - 1,
          );
          dialog.removeAttribute("open");
        }
      }
    };

    const stop = observeWhenReady<HTMLDialogElement>(
      ref,
      (target) => target as HTMLDialogElement,
      (dialog) => {
        currentDialog = dialog;
        dialog.addEventListener("close", handleClose);
        sync(dialog);
      },
      (dialog) => {
        dialog.removeEventListener("close", handleClose);
        removeModalDialog(dialog);
        if (currentDialog === dialog) currentDialog = null;
      },
    );

    return () => {
      stop();
    };
  }, [open, ref]);

  useEffect(() => {
    const dialogRef = ref;
    return () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      removeModalDialog(dialog);
      if (dialog.open) {
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      }
    };
  }, [ref]);
}
