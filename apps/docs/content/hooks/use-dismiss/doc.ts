import type { DocItem } from "../../types";

export const doc = {
  slug: "use-dismiss",
  title: "useDismiss",
  description:
    "Light-dismiss handler listening to outside pointer clicks and Escape key presses for popovers and dialogs.",
  rsc: false,
  npmImport: 'import { useDismiss } from "@punctul/primitives/a11y";',
  props: [
    {
      name: "ref",
      type: "RefObject<HTMLElement | null>",
      required: true,
      description: "Target container ref to guard from clicks and focus",
    },
    {
      name: "onDismiss",
      type: "(event?: Event) => void",
      required: true,
      description: "Callback triggered when user clicks outside or presses Escape",
    },
    {
      name: "enabled",
      type: "boolean",
      defaultValue: "true",
      description: "Whether dismiss listeners are active",
    },
    {
      name: "ignoreRefs",
      type: "Array<RefObject<HTMLElement | null>>",
      defaultValue: "[]",
      description: "Refs to ignore on outside clicks (e.g. popover trigger button)",
    },
    {
      name: "escapeKey",
      type: "boolean",
      defaultValue: "true",
      description: "Whether pressing Escape triggers dismissal",
    },
    {
      name: "outsidePress",
      type: "boolean",
      defaultValue: "true",
      description: "Whether clicking outside container triggers dismissal",
    },
    {
      name: "ignoreSecondaryPointerDown",
      type: "boolean",
      defaultValue: "false",
      description:
        "Ignore secondary-button (right-click) pointerdown events so context menus can re-anchor without immediately dismissing",
    },
    {
      name: "focusOut",
      type: "boolean",
      defaultValue: "false",
      description:
        "Dismiss when focus leaves the container and its ignore refs (for example, Tab navigation)",
    },
    {
      name: "restoreFocusOnEscape",
      type: "RefObject<HTMLElement | null> | undefined",
      defaultValue: "undefined",
      description:
        "Element refocused after an Escape dismissal; outside presses keep focus where it landed",
    },
  ],
  returnType: "void",
  returns: [],
} satisfies DocItem;
