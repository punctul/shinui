"use client";

import { useClipboard } from "@punctul/primitives/a11y";
import type { MouseEvent } from "react";
import { Button } from "../button";
import { CheckIcon, CloseIcon, CopyIcon } from "../internal/components/icons";
import type { CopyButtonProps } from "./types";

/**
 * ShinUI CopyButton (Client Component).
 * One-click clipboard copy button with visual checkmark feedback.
 * Reuses internal @punctul/primitives/a11y useClipboard hook.
 */
export function CopyButton({
  text,
  timeout = 2000,
  label = "Copy code",
  copiedLabel = "Copied",
  errorLabel = "Copy failed",
  variant = "outline",
  density = "ultra",
  color,
  style,
  className,
  onClick,
  ...props
}: CopyButtonProps) {
  const { copy, hasCopied: copied, error } = useClipboard({ timeout });

  const handleCopy = async (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    e.stopPropagation();
    await copy(text);
  };

  const statusLabel = error ? errorLabel : copied ? copiedLabel : label;
  const statusColor = error ? "danger" : copied ? "success" : color;

  return (
    <>
      <Button
        variant={variant}
        density={density}
        color={statusColor}
        aria-label={statusLabel}
        className={className}
        style={style}
        {...props}
        onClick={handleCopy}
      >
        <span
          className="shin-copy-icon-slot"
          data-state={error ? "error" : copied ? "copied" : "idle"}
          aria-hidden="true"
        >
          <CopyIcon className="shin-copy-icon shin-copy-icon-idle" width="14" height="14" />
          <CheckIcon
            className="shin-copy-icon shin-copy-icon-check"
            width="14"
            height="14"
            strokeWidth={2.5}
          />
          <CloseIcon
            className="shin-copy-icon shin-copy-icon-error"
            width="14"
            height="14"
            strokeWidth={2.5}
          />
        </span>
        <span key={statusLabel} className="shin-copy-text">
          {statusLabel}
        </span>
      </Button>

      {/* Announce success/failure reliably: mutating the focused button's label
          is not announced by screen readers. */}
      <span role="status" aria-live="polite" className="shin-sr-text">
        {error ? errorLabel : copied ? copiedLabel : ""}
      </span>
    </>
  );
}
