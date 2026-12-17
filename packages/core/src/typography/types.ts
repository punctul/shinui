import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingVisualSize = "display" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface HeadingProps extends ComponentProps<"h1"> {
  level?: HeadingLevel | undefined;
  size?: HeadingVisualSize | undefined;
  balance?: boolean | undefined;
  gradient?: boolean | undefined;
  /**
   * Renders an in-page anchor link before the content. Requires an `id` so the
   * link target resolves; the anchor navigates natively via the URL hash
   * (pure RSC — no clipboard island).
   */
  anchor?: boolean | undefined;
  color?: ShinColorProp | undefined;
}

export type TextVariant = "body" | "lead" | "muted" | "caption" | "small" | "semibold";
export type TextSize = "sm" | "base" | "md" | "lg" | "2xl";
export type TextTone = "default" | "muted" | "subtle";
export type TextWeight = "regular" | "medium" | "semibold" | "bold" | "extrabold";

export type TextAs = "p" | "span" | "div" | "label" | "small";

export interface TextProps extends ComponentProps<"p"> {
  as?: TextAs | undefined;
  variant?: TextVariant | undefined;
  /** Font size and paired line-height; overrides the variant preset. */
  size?: TextSize | undefined;
  /** Text color tone; overrides the variant preset (color still wins). */
  tone?: TextTone | undefined;
  /** Font weight; overrides the variant preset. */
  weight?: TextWeight | undefined;
  truncate?: boolean | undefined;
  clamp?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  pretty?: boolean | undefined;
  color?: ShinColorProp | undefined;
}

export interface BlockquoteProps extends ComponentProps<"blockquote"> {
  author?: string | undefined;
  cite?: string | undefined;
}

export interface InlineCodeProps extends ComponentProps<"code"> {
  /** Intent color channel: token name (e.g. "accent", "danger") or any custom CSS color. */
  color?: ShinColorProp | undefined;
}

export interface ProseProps extends ComponentProps<"div"> {
  size?: "default" | "sm" | "lg" | undefined;
}
