<!-- AUTO-GENERATED from apps/docs/content/hooks/use-native-dialog/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useNativeDialog

> Headless utility hook · [Live documentation](/docs/hooks/use-native-dialog)

Synchronizes declarative React open state with native HTML5 <dialog> (.showModal() / .close()), autofocus markers [data-autofocus], and native close events.

## Installation

Eject the source into your project:

```bash
npx shinui add use-native-dialog
```

Or import the published package:

```tsx
import { useNativeDialog } from "@punctul/primitives/overlay";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open * | boolean | — | Declarative visibility state of the dialog |
| ref * | RefObject<HTMLDialogElement \| null> | — | Ref to the native <dialog> element |
| onClose | () => void | undefined | Synchronizes React state when dialog closes natively (Escape, cancel, dialog form submit) |

## Return value

Signature: `void`

## Source

/docs/hooks/use-native-dialog
