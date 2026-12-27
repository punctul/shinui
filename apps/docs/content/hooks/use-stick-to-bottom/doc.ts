import type { DocItem } from "../../types";

export const doc = {
  slug: "use-stick-to-bottom",
  title: "useStickToBottom",
  description:
    "Pins a scroll container to the bottom as content is appended, until the user scrolls up. Exposes `isAtBottom` and `scrollToBottom()` for streaming logs and conversations.",
  rsc: false,
  npmImport: 'import { useStickToBottom } from "@punctul/primitives/performance";',
  props: [
    {
      component: "useStickToBottom",
      name: "threshold",
      type: "number",
      defaultValue: "24",
      description: "Distance in pixels from the bottom still treated as at bottom",
    },
    {
      component: "useStickToBottom",
      name: "enabled",
      type: "boolean",
      defaultValue: "true",
      description: "Disable auto-follow while still reporting `isAtBottom`",
    },
  ],
  returnType: "UseStickToBottomResult<T>",
  returns: [
    {
      component: "useStickToBottom",
      name: "ref",
      type: "RefCallback<T>",
      description: "Callback ref to attach to the scroll container",
    },
    {
      component: "useStickToBottom",
      name: "isAtBottom",
      type: "boolean",
      description: "Whether the container is currently within threshold of the bottom",
    },
    {
      component: "useStickToBottom",
      name: "scrollToBottom",
      type: "(behavior?: ScrollBehavior) => void",
      description: "Scroll to the bottom and resume auto-follow",
    },
  ],
} satisfies DocItem;
