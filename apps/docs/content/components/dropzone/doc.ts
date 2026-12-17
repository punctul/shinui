import type { DocItem } from "../../types";

export const doc = {
  slug: "dropzone",
  title: "Dropzone",
  description:
    "Accessible HTML5 Drag & Drop file uploader with MIME type filtering, max/min file size constraints, and visual rejection feedback. name participates in FormData only when clickToBrowse is true; file count/size validation stays in onReject or a Form schema.",
  rsc: false,
  npmImport: 'import { Dropzone } from "@punctul/core/dropzone";',
  props: [
    {
      component: "Dropzone",
      name: "accept",
      type: "string | string[]",
      description: "MIME type(s) or file extensions, e.g. 'image/*' or ['.png', '.jpg']",
    },
    {
      component: "Dropzone",
      name: "maxSize",
      type: "number",
      description: "Maximum allowable file size in bytes",
    },
    {
      component: "Dropzone",
      name: "minSize",
      type: "number",
      description: "Minimum file size in bytes",
    },
    {
      component: "Dropzone",
      name: "maxFiles",
      type: "number",
      description: "Maximum file count allowed (0 for unlimited)",
    },
    {
      component: "Dropzone",
      name: "multiple",
      type: "boolean",
      defaultValue: "true",
      description: "Whether multiple files can be selected or dropped at once",
    },
    {
      component: "Dropzone",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables drag-and-drop and file dialog",
    },
    {
      component: "Dropzone",
      name: "clickToBrowse",
      type: "boolean",
      defaultValue: "true",
      description:
        "Opens the file dialog on click and exposes button semantics. Set false for a drop-only surface that owns its clicks.",
    },
    {
      component: "Dropzone",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and target scale",
    },
    {
      component: "Dropzone",
      name: "name",
      type: "string",
      description:
        "Form field name for the click-to-browse file input; ignored when clickToBrowse is false",
    },
    {
      component: "Dropzone",
      name: "labels",
      type: "DropzoneLabels",
      description:
        "Localized prompt and rejection messages (browse, drop, dropOnly, anyFile, supported, tooManyFiles, invalidType, tooLarge, tooSmall)",
    },
    {
      component: "Dropzone",
      name: "onDrop",
      type: "(acceptedFiles: File[], event?: DragEvent<HTMLDivElement>) => void",
      description:
        "Callback invoked with valid accepted files; dropped files also receive the drop event for pointer coordinates",
    },
    {
      component: "Dropzone",
      name: "onReject",
      type: "(rejections: FileRejection[]) => void",
      description: "Callback invoked with rejected files and error codes",
    },
    {
      component: "Dropzone",
      name: "children",
      type: "ReactNode | ((state: { isDragActive: boolean; isDragReject: boolean; disabled: boolean }) => ReactNode)",
      description: "Custom content, or a render prop receiving live drag state",
    },
  ],
} satisfies DocItem;
