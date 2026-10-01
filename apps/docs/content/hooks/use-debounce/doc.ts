import type { DocItem } from "../../types";

export const doc = {
  slug: "use-debounce",
  title: "useDebounce & useDebouncedCallback",
  description:
    "Debounces fast changing inputs (like search bars) with cancel and flush support. useDebounce returns the settled value; useDebouncedCallback wraps an event handler.",
  rsc: false,
  npmImport: 'import { useDebounce, useDebouncedCallback } from "@punctul/primitives/performance";',
  props: [
    {
      component: "useDebounce",
      name: "value",
      type: "T",
      required: true,
      description: "Fast-updating value to debounce (e.g. search query)",
    },
    {
      component: "useDebounce",
      name: "delay",
      type: "number",
      required: true,
      description: "Debounce delay window in milliseconds",
    },
    {
      component: "useDebouncedCallback",
      name: "callback",
      type: "(...args: TArgs) => TReturn",
      required: true,
      description: "Function to debounce",
    },
    {
      component: "useDebouncedCallback",
      name: "delay",
      type: "number",
      required: true,
      description: "Debounce delay window in milliseconds",
    },
  ],
  returnType: "T for useDebounce, DebouncedFunction<TArgs> for useDebouncedCallback",
  returns: [
    {
      component: "useDebounce",
      name: "debouncedValue",
      type: "T",
      description: "Value that only updates after delay ms of inactivity",
    },
    {
      component: "useDebouncedCallback",
      name: "debouncedFn",
      type: "DebouncedFunction<TArgs>",
      description:
        "Debounced callback returned by useDebouncedCallback (exposes `.cancel()` and `.flush()`)",
    },
  ],
} satisfies DocItem;
