<!-- AUTO-GENERATED from apps/docs/content/hooks/use-file-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useFilePicker

> Headless utility hook · [Live documentation](/docs/hooks/use-file-picker)

Opens the native file picker from any trigger and resolves the selected files, or null when the dialog is cancelled.

## Installation

Eject the source into your project:

```bash
npx shinui add use-file-picker
```

Or import the published package:

```tsx
import { useFilePicker } from "@punctul/primitives/form";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.accept | string \| string[] | — | MIME types or extensions forwarded to the underlying file input |
| options.multiple | boolean | false | Allow selecting more than one file |

## Return value

Signature: `UseFilePickerReturn`

| Return key | Type | Description |
| :--- | :--- | :--- |
| open | () => Promise<File[] \| null> | Opens the picker and resolves the files; resolves null on cancel, unmount, or a second concurrent call |
| busy | boolean | True while the picker is open |

## Source

/docs/hooks/use-file-picker
