import type { DocItem } from "../../types";

export const doc = {
  slug: "alert-dialog",
  title: "AlertDialog",
  description:
    'Interrupting confirmation dialog built on the native <dialog> modal: role="alertdialog", no backdrop light-dismiss, and focus defaulting to the least destructive action.',
  rsc: false,
  npmImport:
    'import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogAction, AlertDialogCancel } from "@punctul/core/alert-dialog";',
  props: [
    {
      component: "AlertDialog",
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      description: "Controlled and uncontrolled open state",
    },
    {
      component: "AlertDialogTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default trigger with any element that spreads props — custom elements own their styling; behavior, ARIA, ref and your className are merged",
    },
    {
      component: "AlertDialogContent",
      name: "role",
      type: '"alertdialog"',
      defaultValue: '"alertdialog"',
      description: "Backdrop clicks never dismiss; Escape still cancels",
    },
    {
      component: "AlertDialogCancel",
      name: "autoFocus",
      type: "boolean",
      defaultValue: "true",
      description: "Focus starts on the least destructive action",
    },
  ],
} satisfies DocItem;
