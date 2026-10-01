import type { DocItem } from "../../types";

export const doc = {
  slug: "use-clipboard",
  title: "useClipboard",
  description:
    "Copies text to clipboard with auto-resetting feedback timer (hasCopied) and fallback for older browsers.",
  rsc: false,
  npmImport: 'import { useClipboard } from "@punctul/primitives/a11y";',
  props: [
    {
      name: "options.timeout",
      type: "number",
      defaultValue: "2000",
      description: "Duration in milliseconds before hasCopied resets to false",
    },
  ],
  returnType: "UseClipboardReturn",
  returns: [
    {
      name: "copy",
      type: "(text: string) => Promise<boolean>",
      description: "Asynchronous copy function with fallback for legacy browsers",
    },
    {
      name: "hasCopied",
      type: "boolean",
      description: "True for timeout ms after text is successfully copied",
    },
    {
      name: "error",
      type: "Error | null",
      description: "Error encountered during copy operation if any",
    },
    {
      name: "reset",
      type: "() => void",
      description: "Manually resets hasCopied and error states immediately",
    },
  ],
} satisfies DocItem;
