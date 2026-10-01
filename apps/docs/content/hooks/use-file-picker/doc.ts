import type { DocItem } from "../../types";

export const doc = {
  slug: "use-file-picker",
  title: "useFilePicker",
  description:
    "Opens the native file picker from any trigger and resolves the selected files, or null when the dialog is cancelled.",
  rsc: false,
  npmImport: 'import { useFilePicker } from "@punctul/primitives/form";',
  props: [
    {
      name: "options.accept",
      type: "string | string[]",
      description: "MIME types or extensions forwarded to the underlying file input",
    },
    {
      name: "options.multiple",
      type: "boolean",
      defaultValue: "false",
      description: "Allow selecting more than one file",
    },
  ],
  returnType: "UseFilePickerReturn",
  returns: [
    {
      name: "open",
      type: "() => Promise<File[] | null>",
      description:
        "Opens the picker and resolves the files; resolves null on cancel, unmount, or a second concurrent call",
    },
    {
      name: "busy",
      type: "boolean",
      description: "True while the picker is open",
    },
  ],
} satisfies DocItem;
