import type { DocItem } from "../../types";

export const doc = {
  slug: "use-roving-registry",
  title: "useRovingRegistry",
  description:
    "Id-based registry over useRovingFocus. Items register themselves by stable id and receive roving tabindex props; the order follows the registered nodes' document positions so mounting or conditional items can never produce stale indices. Optional first-character typeahead with a 500ms buffer.",
  rsc: false,
  npmImport: 'import { useRovingRegistry } from "@punctul/primitives/a11y";',
  props: [
    {
      name: "orientation",
      type: "'horizontal' | 'vertical' | 'both' | 'grid'",
      defaultValue: "'vertical'",
      description: "Keyboard navigation direction; grid uses columns for vertical strides",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "true",
      description: "Wrap around at the first/last item",
    },
    {
      name: "options.columns",
      type: "number",
      defaultValue: "undefined",
      description: "Columns per row for grid orientation; forwarded to useRovingFocus",
    },
    {
      name: "options.typeahead",
      type: "boolean",
      defaultValue: "false",
      description: "Printable keys jump to the next item whose label matches the typed prefix",
    },
    {
      component: "useRegisterRovingItem",
      name: "registry / id / nodeRef / disabled / label",
      type: "(registry, id: string, nodeRef: RefObject<HTMLElement | null>, disabled?, label?) => void",
      description:
        "Companion export from @punctul/primitives/a11y: registers an item for the component's lifetime (label powers typeahead matching)",
    },
  ],
  returnType: "RovingRegistry",
  returns: [
    {
      name: "focusedIndex / itemCount",
      type: "number / number",
      description: "Live focused index (DOM order) and registered item count",
    },
    {
      name: "registerItem / unregisterItem",
      type: "(id, node?, label?) => void / (id) => void",
      description: "Item registration; label powers typeahead matching",
    },
    {
      name: "getItemIndex / getItemProps",
      type: "(id) => number / (id) => RovingItemProps | undefined",
      description: "DOM-ordered index and the roving tabIndex/ref/onKeyDown/onFocus props",
    },
    {
      name: "setFocusedIndex / focusIndex / focusItem",
      type: "(index) => void / (index, options?) => void / (id) => void",
      description: "Move roving state (and DOM focus for focusIndex/focusItem)",
    },
  ],
} satisfies DocItem;
