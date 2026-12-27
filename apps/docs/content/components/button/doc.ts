import type { DocItem } from "../../types";

export const doc = {
  slug: "button",
  title: "Button",
  description:
    "Server-safe button rendering a native <button> or <a>, with an optional ButtonInteractive client entry for ripple and pending states.",
  rsc: true,
  npmImport:
    'import { Button } from "@punctul/core/button";\nimport { ButtonInteractive } from "@punctul/core/button/interactive";',
  props: [
    {
      component: "Button",
      name: "variant",
      type: "'solid' | 'soft' | 'outline' | 'ghost'",
      defaultValue: "'solid'",
      description:
        'Visual surface style (solid, soft, outline, or ghost); use the color prop for semantic intents (e.g. color="danger")',
    },
    {
      component: "Button",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, secondary, accent, success, warning, danger) or a custom CSS color.",
    },
    {
      component: "Button",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Size and padding density scale",
    },
    {
      component: "Button",
      name: "href",
      type: "string",
      defaultValue: "undefined",
      description: "Renders as an accessible anchor <a> when href is specified",
    },
    {
      component: "Button",
      name: "startSlot",
      type: "ReactNode",
      defaultValue: "undefined",
      description:
        "Logical inline-start content or icon; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "Button",
      name: "endSlot",
      type: "ReactNode",
      defaultValue: "undefined",
      description:
        "Logical inline-end content or icon; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "Button",
      name: "leftSlot",
      type: "ReactNode",
      defaultValue: "undefined",
      description:
        "Deprecated alias for `startSlot` (leading content or icon); `startSlot` takes precedence",
    },
    {
      component: "Button",
      name: "rightSlot",
      type: "ReactNode",
      defaultValue: "undefined",
      description:
        "Deprecated alias for `endSlot` (trailing content or icon); `endSlot` takes precedence",
    },
    {
      component: "Button",
      name: "iconOnly",
      type: "boolean",
      defaultValue: "false",
      description: "Renders button as an equal 1:1 aspect-ratio square for standalone icons",
    },
    {
      component: "Button",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables interaction and triggers visual muted state",
    },
    {
      component: "Button",
      name: "type",
      type: "'button' | 'submit' | 'reset'",
      description: "Native HTML button type attribute",
    },
    {
      component: "Button",
      name: "target",
      type: "string",
      description: "Anchor target forwarded when `href` is set (for example `_blank`)",
    },
    {
      component: "Button",
      name: "rel",
      type: "string",
      description: 'Anchor rel forwarded when `href` is set (for example `"noopener noreferrer"`)',
    },
    {
      component: "ButtonInteractive",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "Displays spinner and disables interactions during async tasks",
    },
    {
      component: "ButtonInteractive",
      name: "loadingText",
      type: "ReactNode",
      defaultValue: "undefined",
      description: "Temporary label displayed while loading is active",
    },
    {
      component: "ButtonInteractive",
      name: "haptic",
      type: "boolean",
      defaultValue: "false",
      description: "Triggers subtle Web Haptic vibration on supported touch devices",
    },
  ],
} satisfies DocItem;
