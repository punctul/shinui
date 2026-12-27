import type { DocItem } from "../../types";

export const doc = {
  slug: "use-floating-overlay",
  title: "useFloatingOverlay",
  description:
    "Shared anchored-floating overlay engine that collapses light dismiss (outside press + Escape with focus restore), @floating-ui/dom positioning with auto-update, and exit presence into a single hook. Powers Popover, Select, Combobox, ContextMenu, Tooltip, HoverCard and DatePicker.",
  rsc: false,
  npmImport: 'import { useFloatingOverlay } from "@punctul/primitives/overlay";',
  props: [
    {
      name: "open",
      type: "boolean",
      required: true,
      description: "Whether the overlay is open",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      required: true,
      description: "Called with false on Escape / outside press",
    },
    {
      name: "referenceRef",
      type: "RefObject<ReferenceElement | null>",
      required: true,
      description: "Anchor element (or a floating-ui virtual element such as the pointer)",
    },
    {
      name: "contentRef",
      type: "RefObject<T | null>",
      required: true,
      description: "The floating surface element",
    },
    {
      name: "ignoreRefs",
      type: "RefObject<HTMLElement | null>[]",
      description: "Refs that must not count as an outside press (e.g. the trigger)",
    },
    {
      name: "restoreFocusOnEscape",
      type: "RefObject<HTMLElement | null> | undefined",
      defaultValue: "undefined",
      description: "Element refocused after an Escape dismissal (omit to keep focus put)",
    },
    {
      name: "escapeKey",
      type: "boolean",
      defaultValue: "true",
      description: "Enable Escape-key dismissal",
    },
    {
      name: "outsidePress",
      type: "boolean",
      defaultValue: "true",
      description: "Enable outside-pointer dismissal",
    },
    {
      name: "ignoreSecondaryPointerDown",
      type: "boolean",
      defaultValue: "false",
      description: "Ignore secondary-button pointerdown events when checking outside clicks",
    },
    {
      name: "focusOut",
      type: "boolean",
      defaultValue: "false",
      description: "Dismiss when focus leaves the surface (for example, Tab navigation)",
    },
    {
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom'",
      description: "Preferred placement relative to the anchor",
    },
    {
      name: "strategy",
      type: "Strategy",
      defaultValue: "'absolute'",
      description: "CSS positioning strategy passed to floating-ui",
    },
    {
      name: "offset",
      type: "number",
      defaultValue: "8",
      description: "Pixel gap between the anchor and the surface",
    },
    {
      name: "padding",
      type: "number",
      defaultValue: "8",
      description: "Viewport edge padding used by collision shift",
    },
    {
      name: "fallbackPlacements",
      type: "Placement[] | undefined",
      defaultValue: "undefined",
      description: "Placement fallbacks tried by flip when the preferred side does not fit",
    },
    {
      name: "middleware",
      type: "Middleware[] | undefined",
      defaultValue: "undefined",
      description:
        "Custom floating-ui middleware; replaces the default offset + flip + shift stack",
    },
    {
      name: "arrowRef",
      type: "RefObject<HTMLElement | null> | undefined",
      defaultValue: "undefined",
      description:
        "Optional arrow element ref positioned automatically with floating-ui arrow() middleware",
    },
    {
      name: "arrowPadding",
      type: "number",
      defaultValue: "6",
      description: "Minimum edge padding in px between the arrow and surface corners",
    },
    {
      name: "updateKey",
      type: "number | undefined",
      defaultValue: "undefined",
      description:
        "Change this value to force a reposition while open (for example, a context-menu re-anchor)",
    },
    {
      name: "onPosition",
      type: "((position: FloatingPosition) => void) | undefined",
      defaultValue: "undefined",
      description:
        "Receives the computed position instead of the default left/top write, for custom styling",
    },
  ],
  returnType: "UseFloatingOverlayResult<T>",
  returns: [
    {
      name: "present",
      type: "boolean",
      description: "Keep the surface mounted while its exit transition plays",
    },
    {
      name: "surfaceRef",
      type: "RefCallback<T>",
      description: "Merged ref to attach to the surface element (contentRef + presence)",
    },
    {
      name: "state",
      type: "'open' | 'closed'",
      description: "Value for the surface's data-state attribute",
    },
  ],
} satisfies DocItem;
