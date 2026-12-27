"use client";

import { Button } from "@punctul/core/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@punctul/core/dropdown-menu";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ChevronDown, Copy, Edit, Trash2 } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface DropdownMenuPlaygroundProps {
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  offsetValue: number;
  disabledItem: boolean;
  triggerText: string;
}

export const Playground = definePlayground<DropdownMenuPlaygroundProps>({
  component: "DropdownMenu",
  controls: {
    placement: {
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
    },
    offsetValue: {
      min: 0,
      max: 32,
      step: 2,
      default: 8,
      description: "Distance between trigger and menu in px",
    },
    disabledItem: {
      default: false,
      description: "Disable the Edit item",
    },
    triggerText: {
      default: "Actions Menu",
    },
  },
  snippet: (values) =>
    `<DropdownMenu placement="${values.placement}">\n  <DropdownMenuTrigger render={<Button variant="outline">${values.triggerText}</Button>} />\n  <DropdownMenuContent offsetValue={${values.offsetValue}}>\n    <DropdownMenuItem leftSlot={<Copy size={14} />}>Copy link</DropdownMenuItem>\n    <DropdownMenuItem${values.disabledItem ? " disabled" : ""} leftSlot={<Edit size={14} />}>Edit item</DropdownMenuItem>\n    <DropdownMenuSeparator />\n    <DropdownMenuItem leftSlot={<Trash2 size={14} />}>Delete</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>`,
  render: (values) => {
    return (
      <DropdownMenu placement={values.placement}>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              rightSlot={<ChevronDown size={ICONS.sm} aria-hidden="true" />}
            >
              {values.triggerText}
            </Button>
          }
        />
        <DropdownMenuContent offsetValue={values.offsetValue}>
          <DropdownMenuItem leftSlot={<Copy size={ICONS.sm} />}>Copy link</DropdownMenuItem>
          <DropdownMenuItem disabled={values.disabledItem} leftSlot={<Edit size={ICONS.sm} />}>
            Edit project
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leftSlot={<Trash2 size={ICONS.sm} />}>Delete item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
});
