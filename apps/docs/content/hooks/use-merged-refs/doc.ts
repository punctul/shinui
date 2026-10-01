import type { DocItem } from "../../types";

export const doc = {
  slug: "use-merged-refs",
  title: "useMergedRefs",
  description:
    "Stable ref-merging hook. Calling mergeRefs(...) inline returns a fresh callback every render, forcing React to detach/re-attach the underlying refs; this returns a callback whose identity never changes, reading the latest refs from a ref so the DOM node is attached once.",
  rsc: false,
  npmImport: 'import { useMergedRefs } from "@punctul/primitives/performance";',
  props: [
    {
      name: "...refs",
      type: "(Ref<T> | undefined | null)[]",
      description:
        "Refs to merge. The set must stay stable for the component's lifetime; use inline mergeRefs or a keyed useMemo when a ref is added after mount",
    },
  ],
  returnType: "RefCallback<T>",
  returns: [
    {
      name: "mergeRef",
      type: "RefCallback<T>",
      description: "A stable callback that forwards the node to every merged ref",
    },
  ],
} satisfies DocItem;
