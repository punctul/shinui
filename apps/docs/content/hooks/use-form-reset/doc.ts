import type { DocItem } from "../../types";

export const doc = {
  slug: "use-form-reset",
  title: "useFormReset",
  description:
    "Subscribes to the native reset event on the nearest enclosing <form> so uncontrolled custom controls restore their default state when a user resets the form.",
  rsc: false,
  npmImport: 'import { useFormReset } from "@punctul/primitives/form";',
  props: [
    {
      name: "elementRef",
      type: "RefObject<HTMLElement | null>",
      required: true,
      description: "Ref to an element inside the owning <form> (or a control exposing .form)",
    },
    {
      name: "onReset",
      type: "() => void",
      required: true,
      description: "Callback invoked when the enclosing form fires a native reset event",
    },
    {
      name: "enabled",
      type: "boolean",
      defaultValue: "true",
      description: "Set false for controlled controls so resets do not override external state",
    },
  ],
  returnType: "void",
  returns: [],
} satisfies DocItem;
