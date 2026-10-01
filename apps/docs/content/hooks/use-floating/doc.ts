import type { DocItem } from "../../types";

export const doc = {
  slug: "use-floating",
  title: "useFloating",
  description:
    "Anchored floating positioning primitive using @floating-ui/dom. Handles collision detection (flip, shift), auto-updates on scroll and resize, and can delegate final positioning to onPosition for custom styling.",
  rsc: false,
  npmImport: 'import { useFloating } from "@punctul/primitives/overlay";',
  returnType: "void",
  props: [
    {
      name: "options.open",
      type: "boolean",
      required: true,
      description: "Whether the floating element is active and anchored",
    },
    {
      name: "options.referenceRef",
      type: "RefObject<ReferenceElement | null>",
      required: true,
      description: "Anchor reference element or virtual pointer element",
    },
    {
      name: "options.contentRef",
      type: "RefObject<HTMLElement | null>",
      required: true,
      description: "Floating content element to position",
    },
    {
      name: "options.placement",
      type: "Placement",
      defaultValue: "'bottom'",
      description: "Placement relative to anchor (top, bottom, left, right, etc.)",
    },
    {
      name: "options.strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "CSS positioning strategy",
    },
    {
      name: "options.offset",
      type: "number",
      defaultValue: "8",
      description: "Pixel gap between reference and floating content",
    },
    {
      name: "options.padding",
      type: "number",
      defaultValue: "8",
      description: "Viewport edge padding for collision shift",
    },
    {
      name: "options.fallbackPlacements",
      type: "Placement[] | undefined",
      defaultValue: "undefined",
      description: "Placement fallbacks tried by flip when the preferred side does not fit",
    },
    {
      name: "options.middleware",
      type: "Middleware[] | undefined",
      defaultValue: "undefined",
      description:
        "Custom floating-ui middleware; replaces the default offset + flip + shift stack",
    },
    {
      name: "options.arrowRef",
      type: "RefObject<HTMLElement | null> | undefined",
      defaultValue: "undefined",
      description:
        "Optional arrow element ref positioned automatically with floating-ui arrow() middleware",
    },
    {
      name: "options.arrowPadding",
      type: "number",
      defaultValue: "6",
      description: "Minimum edge padding in px between the arrow and surface corners",
    },
    {
      name: "options.onPosition",
      type: "((position: FloatingPosition) => void) | undefined",
      defaultValue: "undefined",
      description:
        "Receives computed x/y, placement, middlewareData, and the reference/content elements for custom styling instead of the default left/top write",
    },
    {
      name: "options.updateKey",
      type: "number | undefined",
      defaultValue: "undefined",
      description:
        "Change this value to force a reposition while open (for example, a context menu re-anchored to a new pointer position)",
    },
  ],
  returns: [],
} satisfies DocItem;
