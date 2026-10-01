import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type CodeBlockVariant = "default" | "terminal" | "file" | "minimal";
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
   * Pre-rendered, TRUSTED HTML. It is injected with
   * `dangerouslySetInnerHTML`; never pass untrusted user input.
   */
  html?: string;
  /** Plain text copied to the clipboard for `html`-only blocks. */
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
}
