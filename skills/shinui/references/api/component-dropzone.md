<!-- AUTO-GENERATED from apps/docs/content/components/dropzone/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Dropzone

> Client component · [Live documentation](/docs/components/dropzone)

Accessible HTML5 Drag & Drop file uploader with MIME type filtering, max/min file size constraints, and visual rejection feedback. name participates in FormData only when clickToBrowse is true; file count/size validation stays in onReject or a Form schema.

## Installation

Eject the source into your project:

```bash
npx shinui add dropzone
```

Or import the published package:

```tsx
import { Dropzone } from "@punctul/core/dropzone";
```

## Props

### Dropzone

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| accept | string \| string[] | — | MIME type(s) or file extensions, e.g. 'image/*' or ['.png', '.jpg'] |
| maxSize | number | — | Maximum allowable file size in bytes |
| minSize | number | — | Minimum file size in bytes |
| maxFiles | number | — | Maximum file count allowed (0 for unlimited) |
| multiple | boolean | true | Whether multiple files can be selected or dropped at once |
| disabled | boolean | false | Disables drag-and-drop and file dialog |
| clickToBrowse | boolean | true | Opens the file dialog on click and exposes button semantics. Set false for a drop-only surface that owns its clicks. |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and target scale |
| name | string | — | Form field name for the click-to-browse file input; ignored when clickToBrowse is false |
| labels | DropzoneLabels | — | Localized prompt and rejection messages (browse, drop, dropOnly, anyFile, supported, tooManyFiles, invalidType, tooLarge, tooSmall) |
| onDrop | (acceptedFiles: File[], event?: DragEvent<HTMLDivElement>) => void | — | Callback invoked with valid accepted files; dropped files also receive the drop event for pointer coordinates |
| onReject | (rejections: FileRejection[]) => void | — | Callback invoked with rejected files and error codes |
| children | ReactNode \| ((state: { isDragActive: boolean; isDragReject: boolean; disabled: boolean }) => ReactNode) | — | Custom content, or a render prop receiving live drag state |

## Source

/docs/components/dropzone
