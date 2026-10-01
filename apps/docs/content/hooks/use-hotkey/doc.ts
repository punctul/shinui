import type { DocItem } from "../../types";

export const doc = {
  slug: "use-hotkey",
  title: "useHotkey",
  description:
    "Registers global or scoped keyboard shortcut combinations ('mod+k', 'shift+enter') with input suppression.",
  rsc: false,
  npmImport: 'import { useHotkey } from "@punctul/primitives/a11y";',
  props: [
    {
      name: "combos",
      type: "string | string[]",
      required: true,
      description: "Key combination string ('mod+k', 'shift+enter', 'escape')",
    },
    {
      name: "callback",
      type: "(event: KeyboardEvent) => void",
      required: true,
      description: "Handler executed when shortcut matches",
    },
    {
      name: "options.enableInInputs",
      type: "boolean",
      defaultValue: "false",
      description: "Allow hotkey triggers when user is focused inside input or textarea",
    },
    {
      name: "options.preventDefault",
      type: "boolean",
      defaultValue: "true",
      description: "Automatically prevent default browser action",
    },
    {
      name: "options.target",
      type: "RefObject<HTMLElement | null> | Document | Window | null",
      defaultValue: "window",
      description: "Event target to bind the keydown listener to (defaults to window)",
    },
    {
      name: "options.stopPropagation",
      type: "boolean",
      defaultValue: "false",
      description: "Stop event propagation when a combo matches",
    },
    {
      name: "options.enabled",
      type: "boolean",
      defaultValue: "true",
      description: "Whether the hotkey listener is active",
    },
  ],
  returnType: "void",
  returns: [],
} satisfies DocItem;
