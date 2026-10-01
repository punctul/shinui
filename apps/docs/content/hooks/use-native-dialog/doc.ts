import type { DocItem } from "../../types";

export const doc = {
  slug: "use-native-dialog",
  title: "useNativeDialog",
  description:
    "Synchronizes declarative React open state with native HTML5 <dialog> (.showModal() / .close()), autofocus markers [data-autofocus], and native close events.",
  rsc: false,
  npmImport: 'import { useNativeDialog } from "@punctul/primitives/overlay";',
  returnType: "void",
  props: [
    {
      name: "open",
      type: "boolean",
      required: true,
      description: "Declarative visibility state of the dialog",
    },
    {
      name: "ref",
      type: "RefObject<HTMLDialogElement | null>",
      required: true,
      description: "Ref to the native <dialog> element",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "undefined",
      description:
        "Synchronizes React state when dialog closes natively (Escape, cancel, dialog form submit)",
    },
  ],
  returns: [],
} satisfies DocItem;
