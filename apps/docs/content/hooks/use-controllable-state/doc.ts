import type { DocItem } from "../../types";

export const doc = {
  slug: "use-controllable-state",
  title: "useControllableState",
  description:
    "Manages dual controlled and uncontrolled React component state without boilerplate sync effects.",
  rsc: false,
  npmImport: 'import { useControllableState } from "@punctul/primitives/state";',
  props: [
    {
      name: "value",
      type: "T | undefined",
      defaultValue: "undefined",
      description: "Controlled value passed from parent props",
    },
    {
      name: "defaultValue",
      type: "T | (() => T) | undefined",
      defaultValue: "undefined",
      description: "Initial value for uncontrolled internal state",
    },
    {
      name: "onChange",
      type: "((value: T) => void) | undefined",
      defaultValue: "undefined",
      description: "Change callback fired in both controlled and uncontrolled modes",
    },
    {
      name: "isControlled",
      type: "boolean | undefined",
      defaultValue: "undefined",
      description:
        "Explicitly marks the state as controlled; required when undefined is a valid controlled value (for example, clearing a selection)",
    },
  ],
  returnType: "readonly [T, (next: T | ((prev: T) => T)) => void]",
  returns: [
    {
      name: "[0] state",
      type: "T",
      description: "Active state value (derived from controlled prop or internal state)",
    },
    {
      name: "[1] setState",
      type: "(valueOrUpdater: T | ((prev: T) => T)) => void",
      description: "Updates internal state and invokes onChange callback",
    },
  ],
} satisfies DocItem;
