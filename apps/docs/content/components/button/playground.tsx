"use client";

import { Button } from "@punctul/core/button";
import { ButtonInteractive } from "@punctul/core/button/interactive";
import { definePlayground } from "@/components/playground/define-playground";

interface ButtonPlaygroundProps {
  variant: "solid" | "soft" | "outline" | "ghost";
  color: "default" | "primary" | "secondary" | "accent" | "success" | "warning" | "danger";
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  iconOnly: boolean;
  interactive: boolean;
  loading: boolean;
  href: string;
  leftSlot: string;
  rightSlot: string;
  children: string;
}

function sanitizePlaygroundHref(href: string): string | undefined {
  const trimmed = href.trim();
  if (!trimmed || trimmed.includes("\\")) return undefined;
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//")) || trimmed.startsWith("#")) {
    return trimmed;
  }
  return undefined;
}

export const Playground = definePlayground<ButtonPlaygroundProps>({
  component: "Button",
  controls: {
    variant: {
      options: ["solid", "soft", "outline", "ghost"],
      default: "solid",
    },
    color: {
      kind: "color",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      default: "default",
      description: "Semantic intent via Intent Channel",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    iconOnly: {
      default: false,
    },
    interactive: {
      codegen: false,
      default: false,
      description: "Client Component ButtonInteractive with Web ripple effect",
    },
    loading: {
      default: false,
      description: "Show a loading spinner (ButtonInteractive only)",
    },
    href: {
      default: "",
      description: "Render the button as an anchor when provided",
    },
    leftSlot: {
      kind: "slot",
      options: ["rocket", "star", "arrow", "plus", "sparkles", "none"],
      default: "rocket",
    },
    rightSlot: {
      kind: "slot",
      options: ["none", "arrow", "check", "star"],
      default: "none",
      description: "Optional trailing icon",
    },
    children: {
      default: "Launch Project",
    },
  },
  snippet: (values) => {
    const component = values.interactive ? "ButtonInteractive" : "Button";
    const safeHref = sanitizePlaygroundHref(values.href);
    return `<${component}
  variant="${values.variant}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}
  density="${values.density}"${values.disabled ? "\n  disabled" : ""}${values.iconOnly ? "\n  iconOnly" : ""}${
    safeHref ? `\n  href="${safeHref}"` : ""
  }${values.interactive && values.loading ? "\n  loading" : ""}${
    values.leftSlot !== "none" && !values.iconOnly ? `\n  leftSlot={<Rocket size={16} />}` : ""
  }${values.rightSlot !== "none" ? `\n  rightSlot={<ArrowRight size={16} />}` : ""}
>
  ${values.iconOnly ? "<Rocket size={16} />" : values.children}
</${component}>`;
  },
  render: (values, { slotIcon, getSlotIcon }) => {
    const Comp = values.interactive ? ButtonInteractive : Button;
    const rightSlotIcon = values.rightSlot === "none" ? undefined : getSlotIcon(values.rightSlot);
    const safeHref = sanitizePlaygroundHref(values.href);

    return (
      <Comp
        variant={values.variant}
        color={values.color === "default" ? undefined : values.color}
        density={values.density}
        disabled={values.disabled}
        iconOnly={values.iconOnly}
        {...(safeHref ? { href: safeHref } : {})}
        {...(values.interactive ? { loading: values.loading } : {})}
        leftSlot={!values.iconOnly ? slotIcon : undefined}
        rightSlot={!values.iconOnly ? rightSlotIcon : undefined}
        aria-label={values.iconOnly ? values.children : undefined}
      >
        {values.iconOnly ? slotIcon : values.children}
      </Comp>
    );
  },
});
