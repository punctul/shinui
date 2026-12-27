<!-- AUTO-GENERATED from apps/docs/content/components/alert-dialog/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# AlertDialog

> Client component · [Live documentation](/docs/components/alert-dialog)

Interrupting confirmation dialog built on the native <dialog> modal: role="alertdialog", no backdrop light-dismiss, and focus defaulting to the least destructive action.

## Installation

Eject the source into your project:

```bash
npx shinui add alert-dialog
```

Or import the published package:

```tsx
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@punctul/core/alert-dialog";
import { AlertDialogHeader, AlertDialogFooter } from "@punctul/core/alert-dialog/slots";
```

## Props

### AlertDialog

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open / defaultOpen / onOpenChange | boolean / boolean / (open: boolean) => void | — | Controlled and uncontrolled open state |

### AlertDialogTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger with any element that spreads props — custom elements own their styling; behavior, ARIA, ref and your className are merged |

### AlertDialogContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| initialFocus | RefObject<HTMLElement \| null> \| "none" | — | Overrides initial focus when the dialog opens (defaults to [data-autofocus="true"], e.g. AlertDialogCancel) |

### AlertDialogCancel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| autoFocus | boolean | true | Focus starts on the least destructive action |

## Usage notes

- AlertDialogContent always sets role="alertdialog" and disables backdrop click dismissal; Escape still cancels.

## Source

/docs/components/alert-dialog
