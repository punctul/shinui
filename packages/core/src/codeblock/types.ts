import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type CodeBlockVariant = "terminal" | "file" | "ghost";
export type CodeBlockDensity = ShinDensity;

export interface CodeBlockProps extends ComponentProps<"div"> {
  code?: string;
  language?: string;
  filename?: string;
  variant?: CodeBlockVariant;
  density?: CodeBlockDensity;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  copyable?: boolean;
  /**
   * Pre-rendered, TRUSTED HTML. The name makes the trust boundary explicit:
   * this string is injected with `dangerouslySetInnerHTML`. Never pass raw
   * user input; sanitize it first (or use `code` instead).
   */
  trustedHtml?: string;
  /** Plain text copied to the clipboard for `trustedHtml`-only blocks. */
  copyText?: string;
  maxHeight?: number | string;
}

export interface CopyButtonProps extends ComponentProps<"button"> {
  text: string;
  timeout?: number;
  label?: string;
  copiedLabel?: string;
  /** Label shown when the clipboard write fails (default: "Copy failed"). */
  errorLabel?: string;
  color?: ShinColorProp | undefined;
  /** Visual skin forwarded to the underlying Button (default: "outline"). */
  variant?: "solid" | "soft" | "outline" | "ghost";
  /** Control density forwarded to the underlying Button (default: "ultra"). */
  density?: ShinDensity;
}
