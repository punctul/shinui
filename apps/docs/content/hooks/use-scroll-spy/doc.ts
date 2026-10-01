import type { DocItem } from "../../types";

export const doc = {
  slug: "use-scroll-spy",
  title: "useScrollSpy",
  description:
    "Tracks which anchored section is inside the reading band of the viewport. Headless: pass section ids, wire the active id to aria-current on your own links.",
  rsc: false,
  npmImport: 'import { useScrollSpy } from "@punctul/primitives/sensors";',
  props: [
    {
      name: "ids",
      type: "readonly string[]",
      required: true,
      description: "Section element ids, in document order",
    },
    {
      name: "options.rootMargin",
      type: "string",
      defaultValue: '"-80px 0% -60% 0%"',
      description:
        "IntersectionObserver root margin; the default skips the top ~80px and the bottom 60% of the viewport",
    },
    {
      name: "options.updateKey",
      type: "string | number",
      description:
        "Primitive key that forces re-observation when the section elements are replaced but their ids stay the same (e.g. pass the current pathname)",
    },
  ],
  returnType: "string | null",
  returns: [
    {
      name: "activeId",
      type: "string | null",
      description:
        "Id of the first visible section in document order (null when the list is empty)",
    },
  ],
} satisfies DocItem;
