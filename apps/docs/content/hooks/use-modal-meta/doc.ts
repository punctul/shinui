import type { DocItem } from "../../types";

export const doc = {
  slug: "use-modal-meta",
  title: "useModalMeta",
  description:
    "Shared id + presence bookkeeping for modal-like components (Modal, AlertDialog, CommandDialog). Generates stable shin-<prefix>-* ids and tracks whether Title/Description are actually rendered so no dangling aria-labelledby/aria-describedby IDREF is emitted.",
  rsc: false,
  npmImport: 'import { useModalMeta } from "@punctul/primitives/overlay";',
  props: [
    {
      name: "prefix",
      type: "string",
      required: true,
      description: 'Id namespace, e.g. "modal" → shin-modal-<id>',
    },
  ],
  returnType: "ModalMeta",
  returns: [
    {
      name: "contentId / titleId / descriptionId",
      type: "string / string / string",
      description: "Stable ids for the content, title and description elements",
    },
    {
      name: "hasTitle / hasDescription",
      type: "boolean / boolean",
      description: "Whether a Title/Description is currently rendered",
    },
    {
      name: "setHasTitle / setHasDescription",
      type: "(value: boolean) => void",
      description: "Registers Title/Description presence on mount and clears it on unmount",
    },
  ],
} satisfies DocItem;
