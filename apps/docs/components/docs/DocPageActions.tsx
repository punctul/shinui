"use client";

import { Button } from "@punctul/core/button";
import { useClipboard } from "@punctul/primitives/a11y";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Check, FileText } from "lucide-react";
import { useState } from "react";

interface DocPageActionsProps {
  /** Same-origin Markdown endpoint for the current page. */
  markdownPath: string;
}

/** Fetches and copies the current component/hook reference as Markdown. */
export function DocPageActions({ markdownPath }: DocPageActionsProps) {
  const { copy, hasCopied, error: clipboardError } = useClipboard();
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const error = clipboardError !== null || fetchError;

  const handleCopy = async () => {
    if (isFetching) return;
    setIsFetching(true);
    setFetchError(false);

    try {
      const response = await fetch(markdownPath);
      if (!response.ok) throw new Error(`Markdown request failed (${response.status})`);
      const copied = await copy(await response.text());
      if (!copied) setFetchError(true);
    } catch {
      setFetchError(true);
    } finally {
      setIsFetching(false);
    }
  };

  const label = isFetching
    ? "Copying..."
    : error
      ? "Copy failed"
      : hasCopied
        ? "Copied"
        : "Copy page";

  return (
    <>
      <Button
        type="button"
        variant="outline"
        density="compact"
        color={error ? "danger" : hasCopied ? "success" : undefined}
        data-testid="copy-page-markdown"
        title="Copy page as Markdown"
        disabled={isFetching}
        aria-busy={isFetching}
        startSlot={!error && hasCopied ? <Check size={ICONS.sm} /> : <FileText size={ICONS.sm} />}
        onClick={() => {
          void handleCopy();
        }}
      >
        {label}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {error ? "Could not copy the page as Markdown" : hasCopied ? "Page copied as Markdown" : ""}
      </span>
    </>
  );
}
