import type { DocItem } from "../../types";

export const doc = {
  slug: "use-media-query",
  title: "useMediaQuery",
  description:
    "SSR-safe responsive media query hook using useSyncExternalStore and window.matchMedia with zero hydration lag.",
  rsc: false,
  npmImport: 'import { useMediaQuery } from "@punctul/primitives/sensors";',
  returnType: "boolean",
  props: [
    {
      name: "query",
      type: "string",
      required: true,
      description:
        "CSS media query string (e.g., '(min-width: 768px)', '(prefers-color-scheme: dark)')",
    },
    {
      name: "defaultValue",
      type: "boolean",
      defaultValue: "false",
      description: "Fallback value returned during SSR and before window matches",
    },
  ],
  returns: [
    {
      name: "matches",
      type: "boolean",
      description: "True if the media query currently matches the viewport or system settings",
    },
  ],
} satisfies DocItem;
