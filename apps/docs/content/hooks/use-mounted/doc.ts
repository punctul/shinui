import type { DocItem } from "../../types";

export const doc = {
  slug: "use-mounted",
  title: "useMounted",
  description:
    "SSR-safe hydration flag. Returns false during server rendering and initial hydration, then true once React attaches to the client — use it to defer environment-dependent values such as today's date or the browser locale.",
  rsc: false,
  npmImport: 'import { useMounted } from "@punctul/primitives/sensors";',
  props: [],
  returnType: "boolean",
  returns: [
    {
      name: "isMounted",
      type: "boolean",
      description: "False on the server and during hydration; true after the client render commits",
    },
  ],
} satisfies DocItem;
