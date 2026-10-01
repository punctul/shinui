"use client";

import { useClipboard } from "@punctul/primitives/a11y";
import type { MouseEvent } from "react";
import { Button } from "../button";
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
  color,
  style,
  className,
  ...props
}: CopyButtonProps) {
  const { copy, hasCopied: copied, error } = useClipboard({ timeout });

  const handleCopy = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    await copy(text);
  };

  const statusLabel = error ? errorLabel : copied ? copiedLabel : label;
  const statusColor = error ? "danger" : copied ? "success" : color;

  return (
    <>
      <Button
        variant="outline"
        density="ultra"
        color={statusColor}
        onClick={handleCopy}
        aria-label={statusLabel}
        title={statusLabel}
        className={className}
        style={style}
        {...props}
      >
        <span
          className="shin-copy-icon-slot"
          data-state={error ? "error" : copied ? "copied" : "idle"}
          aria-hidden="true"
        >
          <svg
            className="shin-copy-icon shin-copy-icon-idle"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg
            className="shin-copy-icon shin-copy-icon-check"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" pathLength={1} />
          </svg>
          <svg
            className="shin-copy-icon shin-copy-icon-error"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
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
