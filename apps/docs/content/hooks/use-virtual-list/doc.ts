import type { DocItem } from "../../types";

export const doc = {
  slug: "use-virtual-list",
  title: "useVirtualList",
  description:
    "Core virtualization hook computing visible slices via O(log N) binary search and handling dynamic element measurement.",
  rsc: false,
  npmImport: 'import { useVirtualList } from "@punctul/primitives/performance";',
  props: [
    {
      name: "itemCount",
      type: "number",
      required: true,
      description: "Total number of elements in dataset",
    },
    {
      name: "itemHeight",
      type: "number | ((index: number) => number)",
      required: true,
      description: "Fixed item height in pixels or dynamic height estimator function",
    },
    {
      name: "containerRef",
      type: "RefObject<HTMLElement | null>",
      required: true,
      description: "Ref to the scrollable container element",
    },
    {
      name: "overscan",
      type: "number",
      defaultValue: "3",
      description: "Number of additional items rendered outside viewport to prevent flickering",
    },
    {
      name: "horizontal",
      type: "boolean",
      defaultValue: "false",
      description: "Enable horizontal scrolling layout",
    },
    {
      name: "initialScrollOffset",
      type: "number",
      defaultValue: "0",
      description: "Initial scroll position in pixels",
    },
    {
      name: "defaultViewportSize",
      type: "number",
      defaultValue: "400",
      description: "Fallback viewport dimension used during SSR",
    },
    {
      name: "getItemKey",
      type: "(index) => string | number",
      description:
        "Item id used for row keys and cached measurements; pass a new function when items change",
    },
    {
      name: "resetKey",
      type: "unknown",
      description:
        "Changing key that clears cached dynamic measurements when the size formula or item-to-row mapping changes (e.g. sort/filter or a new itemHeight function)",
    },
  ],
  returnType: "UseVirtualListReturn",
  returns: [
    {
      name: "virtualItems",
      type: "VirtualItem[]",
      description:
        "Slice of currently visible items with calculated index, start, size, end offsets",
    },
    {
      name: "totalSize",
      type: "number",
      description: "Total calculated scroll container size in pixels",
    },
    {
      name: "scrollToIndex",
      type: "(index: number, options?: ScrollToIndexOptions) => void",
      description:
        "Smoothly or instantly scrolls container to target item index; ScrollToIndexOptions = { align?: 'start' | 'center' | 'end' | 'auto'; smooth?: boolean }",
    },
    {
      name: "scrollOffset",
      type: "number",
      description: "Current scroll offset in pixels",
    },
    {
      name: "viewportSize",
      type: "number",
      description: "Current viewport dimension in pixels",
    },
    {
      name: "measureElement",
      type: "(node: HTMLElement | null) => (() => void) | undefined",
      description:
        "Measurement ref callback for dynamic item sizes; returns a React 19 ref cleanup function",
    },
  ],
} satisfies DocItem;
