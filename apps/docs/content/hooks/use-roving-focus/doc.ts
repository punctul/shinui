import type { DocItem } from "../../types";

export const doc = {
  slug: "use-roving-focus",
  title: "useRovingFocus",
  description:
    "WAI-ARIA Roving Tabindex hook managing Arrow, Home, and End navigation (including grid row movement) with automatic focus synchronization.",
  rsc: false,
  npmImport: 'import { useRovingFocus } from "@punctul/primitives/a11y";',
  returnType: "UseRovingFocusReturn",
  props: [
    {
      name: "itemCount",
      type: "number",
      required: true,
      description: "Total number of navigable items in the list or group",
    },
    {
      name: "orientation",
      type: "'horizontal' | 'vertical' | 'both' | 'grid'",
      defaultValue: "'vertical'",
      description: "Arrow key navigation axis; grid uses columns for vertical strides",
    },
    {
      name: "columns",
      type: "number",
      defaultValue: "undefined",
      description:
        "Columns per row for grid orientation; ArrowUp/ArrowDown stride by this value and Home/End move within the row",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "true",
      description: "Whether focus loops from the last item back to the first item",
    },
    {
      name: "defaultFocusedIndex",
      type: "number",
      defaultValue: "0",
      description: "Index of the item initially assigned tabIndex=0",
    },
    {
      name: "onFocusedIndexChange",
      type: "(index: number) => void",
      defaultValue: "undefined",
      description: "Callback fired whenever the active focused index changes",
    },
    {
      name: "focusMode",
      type: "'dom' | 'virtual'",
      defaultValue: "'dom'",
      description:
        "dom moves DOM focus with the roving index; virtual keeps only the active index (aria-activedescendant patterns)",
    },
  ],
  returns: [
    {
      name: "focusedIndex",
      type: "number",
      description: "Currently focused item index (0-based)",
    },
    {
      name: "focusIndex",
      type: "(index: number, options?: FocusOptions) => void",
      description: "Imperatively moves DOM focus and active index to the specified item",
    },
    {
      name: "setFocusedIndex",
      type: "(index: number) => void",
      description: "Sets the active index without immediately focusing the DOM element",
    },
    {
      name: "getItemProps",
      type: "(index: number) => { tabIndex: number; ref: (node: HTMLElement | null) => void; onKeyDown: (event: React.KeyboardEvent) => void; onFocus: () => void }",
      description: "Returns { tabIndex, ref, onKeyDown, onFocus } to spread onto each item",
    },
  ],
} satisfies DocItem;
