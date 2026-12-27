"use client";

import { Button } from "@punctul/core/button";
import { Kbd } from "@punctul/core/kbd";
import { List, ListItem } from "@punctul/core/list";
import { Modal, ModalClose, ModalContent, ModalHeader, ModalTitle } from "@punctul/core/modal";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { X } from "lucide-react";

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ShortcutRow {
  label: string;
  keys: readonly string[];
}

const SHORTCUTS: readonly ShortcutRow[] = [
  { label: "Toggle search", keys: ["Ctrl/⌘", "K"] },
  { label: "Open search (quick)", keys: ["/"] },
  { label: "Show this help", keys: ["?"] },
  { label: "Move through results", keys: ["↑", "↓"] },
  { label: "Jump to first / last", keys: ["Home", "End"] },
  { label: "Select result", keys: ["Enter"] },
  { label: "Close overlay", keys: ["Esc"] },
];

/** Global keyboard-reference dialog, opened with `?` or from the command palette. */
export function KeyboardShortcutsDialog({ open, onOpenChange }: KeyboardShortcutsDialogProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} variant="dialog" size="sm">
      <ModalContent>
        <ModalHeader className="flex-row justify-between items-center gap-sm">
          <ModalTitle>Keyboard shortcuts</ModalTitle>
          <ModalClose
            render={
              <Button
                variant="ghost"
                iconOnly
                density="compact"
                data-autofocus
                aria-label="Close keyboard shortcuts"
              />
            }
          >
            <X size={ICONS.lg} />
          </ModalClose>
        </ModalHeader>
        <List marker="none" density="compact" className="shin-docs-divider-list">
          {SHORTCUTS.map((row) => (
            <ListItem key={row.label} className="flex items-center justify-between gap-lg py-sm">
              <Text as="span">{row.label}</Text>
              <span className="flex shrink-0 items-center gap-2xs">
                {row.keys.map((key) => (
                  <Kbd key={key} density="compact">
                    {key}
                  </Kbd>
                ))}
              </span>
            </ListItem>
          ))}
        </List>
      </ModalContent>
    </Modal>
  );
}
