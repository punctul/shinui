import type { DocItem } from "../../types";

export const doc = {
  slug: "virtual-list",
  title: "VirtualList & InfiniteList",
  description:
    "Virtualized list for 100,000+ items with GPU transforms, dynamic height measurement, and token-driven rows through VirtualListItem. The VirtualListHandle ref exposes scrollToIndex, getScrollOffset, getTotalSize, getViewportSize, getRenderedCount, and getContainer.",
  rsc: false,
  npmImport:
    'import { InfiniteList, VirtualList, VirtualListItem } from "@punctul/core/virtual-list";',
  props: [
    {
      component: "VirtualList",
      name: "data",
      type: "readonly T[]",
      required: true,
      description: "Source array of items to render through virtual windowing",
    },
    {
      component: "VirtualList",
      name: "itemHeight",
      type: "number | ((index: number, item: T) => number)",
      required: true,
      description: "Static pixel height or dynamic estimator function per item",
    },
    {
      component: "VirtualList",
      name: "overscan",
      type: "number",
      defaultValue: "3",
      description:
        "Number of buffer items rendered outside viewport to prevent blank spots during fast scrolling",
    },
    {
      component: "VirtualList",
      name: "horizontal",
      type: "boolean",
      defaultValue: "false",
      description: "Enables horizontal virtualization",
    },
    {
      component: "VirtualList",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      defaultValue: "compact",
      description: "Density scale inherited by VirtualListItem rows",
    },
    {
      component: "VirtualList",
      name: "initialScrollOffset",
      type: "number",
      defaultValue: "0",
      description: "Initial scroll position in pixels",
    },
    {
      component: "VirtualList",
      name: "defaultViewportSize",
      type: "number",
      description:
        "Initial viewport size in pixels used by the virtualizer before the container is measured (and as fallback when measurement is unavailable); never rendered to the DOM",
    },
    {
      component: "VirtualList",
      name: "resetKey",
      type: "unknown",
      description:
        "Change to clear cached dynamic item heights when the size formula or item-to-row mapping changes (e.g. after a sort/filter or a new itemHeight function)",
    },
    {
      component: "VirtualList",
      name: "emptyContent",
      type: "ReactNode",
      description: "Fallback UI rendered when data array is empty",
    },
    {
      component: "VirtualList",
      name: "label",
      type: "string",
      defaultValue: "'Scrollable list'",
      description: "Accessible name for the focusable scroll region",
    },
    {
      component: "VirtualList",
      name: "containerRef",
      type: "RefObject<HTMLDivElement | null>",
      description: "Optional external ref attached to scrolling container",
    },
    {
      component: "VirtualList",
      name: "children",
      type: "(item: T, index: number, virtualItem: VirtualItem) => ReactNode",
      required: true,
      description: "Render prop for each visible virtual item",
    },
    {
      component: "VirtualListItem",
      name: "children",
      type: "ReactNode",
      required: true,
      description: "Main row content rendered between the optional slots",
    },
    {
      component: "VirtualListItem",
      name: "separator",
      type: "boolean",
      defaultValue: "true",
      description: "Draws a token-colored separator below the row; the last row hides it",
    },
    {
      component: "VirtualListItem",
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: "Enables hover and focus-within affordances for clickable rows",
    },
    {
      component: "VirtualListItem",
      name: "selected",
      type: "boolean",
      defaultValue: "false",
      description:
        "Applies the selected row background; selection semantics stay with the consumer",
    },
    {
      component: "VirtualListItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Dims the row and exposes aria-disabled",
    },
    {
      component: "VirtualListItem",
      name: "startSlot",
      type: "ReactNode",
      description:
        "Logical inline-start content rendered before the main text, such as an icon or row identifier; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "VirtualListItem",
      name: "endSlot",
      type: "ReactNode",
      description:
        "Logical inline-end content rendered after the main text, such as a badge or timestamp; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "VirtualListItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "VirtualListItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
    },
    {
      component: "InfiniteList",
      name: "onLoadMore",
      type: "() => void | Promise<void>",
      required: true,
      description: "Callback invoked when user scrolls near the end of list",
    },
    {
      component: "InfiniteList",
      name: "hasMore",
      type: "boolean",
      required: true,
      description: "Indicates whether additional items exist to be fetched",
    },
    {
      component: "InfiniteList",
      name: "isLoading",
      type: "boolean",
      defaultValue: "false",
      description: "Displays loadingIndicator and prevents duplicate fetches",
    },
    {
      component: "InfiniteList",
      name: "loadingIndicator",
      type: "ReactNode",
      description: "Custom spinner or skeleton shown at bottom while loading",
    },
    {
      component: "InfiniteList",
      name: "endMessage",
      type: "ReactNode",
      description: "Message rendered once hasMore becomes false",
    },
    {
      component: "InfiniteList",
      name: "rootMargin",
      type: "string",
      defaultValue: "'200px'",
      description: "Threshold distance before reaching bottom to trigger onLoadMore",
    },
    {
      component: "InfiniteList",
      name: "children",
      type: "(item: T, index: number, virtualItem?: VirtualItem) => ReactNode",
      required: true,
      description: "Render prop per item; virtualItem is passed only in virtualized mode",
    },
    {
      component: "InfiniteList",
      name: "itemHeight",
      type: "number | ((index: number, item: T) => number)",
      defaultValue: "50",
      description:
        "Static item height or dynamic estimator (optional on InfiniteList, required on VirtualList)",
    },
    {
      component: "InfiniteList",
      name: "virtualized",
      type: "boolean",
      defaultValue: "true",
      description: "Toggle virtualization; false renders a plain flow-layout fallback",
    },
    {
      component: "InfiniteList",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      defaultValue: "compact",
      description: "Density scale inherited by VirtualListItem rows in both modes",
    },
    {
      component: "InfiniteList",
      name: "containerRef",
      type: "RefObject<HTMLDivElement | null>",
      description: "Optional external ref attached to the scrolling container",
    },
  ],
} satisfies DocItem;
