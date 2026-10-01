import type { DocItem } from "../../types";

export const doc = {
  slug: "use-presence",
  title: "usePresence",
  description:
    "Keeps an exiting element mounted in the DOM while its CSS exit animation or transition plays, unmounting cleanly after waitForExit settles.",
  rsc: false,
  npmImport: 'import { usePresence } from "@punctul/primitives/motion";',
  returnType: "UsePresenceResult<TElement>",
  props: [
    {
      name: "open",
      type: "boolean",
      required: true,
      description: "Declarative visibility state of the animated node",
    },
    {
      name: "options.onExitComplete",
      type: "() => void",
      defaultValue: "undefined",
      description: "Callback invoked once exit animation finishes and node unmounts",
    },
  ],
  returns: [
    {
      name: "present",
      type: "boolean",
      description: "Keep rendering node while true; covers the entire exit animation window",
    },
    {
      name: "ref",
      type: "RefObject<TElement | null>",
      description: "Attach to animated element so its exit transitions can be awaited",
    },
  ],
} satisfies DocItem;
