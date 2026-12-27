import type { DocItem } from "../../types";

export const doc = {
  slug: "alert-dialog",
  title: "AlertDialog",
  description:
    'Interrupting confirmation dialog built on the native <dialog> modal: role="alertdialog", no backdrop light-dismiss, and focus defaulting to the least destructive action.',
  rsc: false,
  npmImport:
    'import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@punctul/core/alert-dialog";\nimport { AlertDialogHeader, AlertDialogFooter } from "@punctul/core/alert-dialog/slots";',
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
      name: "initialFocus",
      type: 'RefObject<HTMLElement | null> | "none"',
      description:
        'Overrides initial focus when the dialog opens (defaults to [data-autofocus="true"], e.g. AlertDialogCancel)',
    },
    {
      component: "AlertDialogCancel",
      name: "autoFocus",
      type: "boolean",
      defaultValue: "true",
      description: "Focus starts on the least destructive action",
    },
  ],
  notes: [
    'AlertDialogContent always sets role="alertdialog" and disables backdrop click dismissal; Escape still cancels.',
  ],
} satisfies DocItem;
