import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp, type ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

type ButtonVariant = "solid" | "soft" | "outline" | "ghost";

/** Button-only props that must never be forwarded onto an anchor. */
const BUTTON_ONLY_PROPS = [
  "type",
  "disabled",
  "formAction",
  "form",
  "formEncType",
  "formMethod",
  "formNoValidate",
  "formTarget",
  "value",
  "name",
] as const;

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  density?: ShinDensity;
  color?: ShinColorProp | undefined;
  href?: string | undefined;
  /** Anchor-only props, forwarded when `href` is set (renders an `<a>`). */
  target?: string | undefined;
  rel?: string | undefined;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  /**
   * When true, renders button as an equal width:height square aspect ratio (1:1)
   * optimized for standalone icons. An accessible `aria-label` or `aria-labelledby`
   * should always be provided.
   */
  iconOnly?: boolean;
}

/**
 * ShinUI Button (Server Component by default - 0 KB JS client).
 * Renders native `<button>` or `<a>` with React 19 formAction compatibility.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Button({
  className,
  variant = "solid",
  density = "default",
  color,
  href,
  leftSlot,
  rightSlot,
  iconOnly = false,
  style,
  children,
  ...props
}: ButtonProps) {
  const colorProps = getColorProps(color, style);
  const classes = cn("shin-button", className);

  const content = (
    <>
      {leftSlot && (
        <span className="shin-slot shin-button-slot shin-button-slot-left">{leftSlot}</span>
      )}
      {children}
      {rightSlot && (
        <span className="shin-slot shin-button-slot shin-button-slot-right">{rightSlot}</span>
      )}
    </>
  );

  if (href) {
    // Strip button-only props: `disabled` is inert on an anchor and the form
    // props would render as invalid attributes.
    const disabled = Boolean(props.disabled);
    const anchorProps = { ...props } as Record<string, unknown>;
    for (const key of BUTTON_ONLY_PROPS) {
      delete anchorProps[key];
    }

    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        className={classes}
        data-variant={variant}
        data-density={density}
        data-icon-only={iconOnly ? "true" : undefined}
        {...colorProps}
        {...(anchorProps as unknown as ComponentProps<"a">)}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      data-variant={variant}
      data-density={density}
      data-icon-only={iconOnly ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {content}
    </button>
  );
}
