"use client";

import { useHotkey } from "@punctul/primitives/a11y";
import { usePresence } from "@punctul/primitives/motion";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { useCallback, useState } from "react";
import { Modal, ModalContent } from "../modal";
import { Command } from "./Command";
import { CommandDialogCloseContext, CommandDialogContext } from "./CommandContext";
import type { CommandDialogProps } from "./types";

/**
 * ShinUI CommandDialog.
 * Modal wrapper connecting Command with native HTML5 `<dialog>` and shortcut toggle (e.g. Cmd+K).
 */
export function CommandDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  hotkey = "mod+k",
  closeOnSelect = true,
  onExitComplete,
  children,
  className,
  ...props
}: CommandDialogProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const { present, ref: dialogPresenceRef } = usePresence<HTMLDialogElement>(open, {
    onExitComplete,
  });
  // Fresh session key on every open keeps <Command> mounted while exiting
  // (via usePresence) while synchronously clearing prior search state on reopen.
  const [sessionState, setSessionState] = useState({ prevOpen: open, session: 0 });
  if (open !== sessionState.prevOpen) {
    setSessionState({
      prevOpen: open,
      session: open ? sessionState.session + 1 : sessionState.session,
    });
  }

  // Bind global hotkey (Cmd+K / Ctrl+K). `enableInInputs` lets the same hotkey
  // close the palette while its input is focused. A parent may own the shortcut
  // instead (e.g. to lazy-mount this dialog), in which case `hotkey` is false.
  const hotkeyEnabled = hotkey !== false;
  useHotkey(
    hotkeyEnabled ? hotkey : "",
    () => {
      setOpen((prev) => !prev);
    },
    { enableInInputs: true, enabled: hotkeyEnabled },
  );

  const handleCloseOnSelect = useCallback(() => {
    if (closeOnSelect) setOpen(false);
  }, [closeOnSelect, setOpen]);

  return (
    <Modal open={open} onOpenChange={setOpen} variant="dialog" size="lg">
      <ModalContent
        ref={dialogPresenceRef}
        aria-label={props["aria-labelledby"] ? undefined : (props["aria-label"] ?? "Command menu")}
        className={cn("shin-command-modal", className)}
      >
        <CommandDialogContext value={true}>
          <CommandDialogCloseContext value={closeOnSelect ? handleCloseOnSelect : null}>
            {present ? (
              <Command key={sessionState.session} {...props}>
                {children}
              </Command>
            ) : null}
          </CommandDialogCloseContext>
        </CommandDialogContext>
      </ModalContent>
    </Modal>
  );
}
