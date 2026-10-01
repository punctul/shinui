import type { DocItem } from "../../types";

export const doc = {
  slug: "use-toggle",
  title: "useToggle",
  description:
    "Ergonomic boolean state toggling hook returning [value, toggle, setValue] with optional forced boolean override.",
  rsc: false,
  npmImport: 'import { useToggle } from "@punctul/primitives/state";',
  props: [
    {
      name: "defaultValue",
      type: "boolean | (() => boolean)",
      defaultValue: "false",
      description: "Initial boolean state value",
    },
  ],
  returnType: "[boolean, (forceValue?: boolean | unknown) => void, (value: boolean) => void]",
  returns: [
    {
      name: "[0] value",
      type: "boolean",
      description: "Current boolean state",
    },
    {
      name: "[1] toggle",
      type: "(forceValue?: boolean | unknown) => void",
      description: "Inverts boolean state or forces to specific value if passed",
    },
    {
      name: "[2] setValue",
      type: "(value: boolean) => void",
      description: "Sets the boolean state directly",
    },
  ],
} satisfies DocItem;
