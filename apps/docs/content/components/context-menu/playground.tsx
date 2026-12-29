"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@punctul/core/context-menu";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Copy, Edit3, Trash2 } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface ContextMenuPlaygroundProps {
  triggerText: string;
  disabledItem: boolean;
}

export const Playground = definePlayground<ContextMenuPlaygroundProps>({
  component: "ContextMenu",
  controls: {
    triggerText: {
      default: "Right-click this area (or press Shift+F10 / Menu key)",
    },
    disabledItem: {
      default: false,
      description: "Disable the Rename item",
    },
  },
  snippet: (values) =>
    `<ContextMenu>\n  <ContextMenuTrigger className="interactive-drop-surface">\n    ${values.triggerText}\n  </ContextMenuTrigger>\n  <ContextMenuContent>\n    <ContextMenuLabel>Context Actions</ContextMenuLabel>\n    <ContextMenuItem startSlot={<Copy size={14} />}>Duplicate</ContextMenuItem>\n    <ContextMenuItem${values.disabledItem ? " disabled" : ""} startSlot={<Edit3 size={14} />}>Rename</ContextMenuItem>\n    <ContextMenuSeparator />\n    <ContextMenuItem startSlot={<Trash2 size={14} />}>Delete</ContextMenuItem>\n  </ContextMenuContent>\n</ContextMenu>`,
  render: (values) => {
    return (
      <ContextMenu>
        <ContextMenuTrigger className="grid place-items-center h-35 border border-dashed border-border rounded-md bg-surface text-foreground-muted text-shin-md select-none p-md text-center">
          {values.triggerText}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>Context Actions</ContextMenuLabel>
          <ContextMenuItem startSlot={<Copy size={ICONS.sm} />}>Duplicate</ContextMenuItem>
          <ContextMenuItem disabled={values.disabledItem} startSlot={<Edit3 size={ICONS.sm} />}>
            Rename…
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem startSlot={<Trash2 size={ICONS.sm} />}>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  },
});
