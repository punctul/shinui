"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { SplitPanes } from "@punctul/core/resizable";
import { ScrollArea } from "@punctul/core/scroll-area";
import { Separator } from "@punctul/core/separator";
import { Heading } from "@punctul/core/typography";
import { useClipboard } from "@punctul/primitives/a11y";
import { Check, Contrast, Languages, Link2, RotateCcw } from "lucide-react";
import { type ReactNode, useState } from "react";

/**
 * Uses `SplitPanes stackBelow="lg"` so the desktop split and mobile stack
 * share one DOM tree — zero hydration remount and zero CLS.
 */
const INSPECTOR_DEFAULT_SIZE = 320;
const INSPECTOR_MIN_SIZE = 240;

interface PlaygroundLayoutProps {
  preview: ReactNode;
  controls: ReactNode;
  codeSnippet?: string | undefined;
  onReset?: (() => void) | undefined;
  /** Returns the current shareable URL; omit for composite playgrounds without schema state. */
  getShareUrl?: (() => string) | undefined;
  componentName?: string | undefined;
  propsCount?: number | undefined;
  inspectorTitle?: string | undefined;
}

export function PlaygroundLayout({
  preview,
  controls,
  codeSnippet,
  onReset,
  getShareUrl,
  componentName,
  propsCount,
  inspectorTitle,
}: PlaygroundLayoutProps) {
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const [surface, setSurface] = useState<"default" | "subtle">("default");
  const { copy, hasCopied } = useClipboard();
  const resolvedInspectorTitle = inspectorTitle ?? "Props Inspector";

  const handleReset = () => {
    setDirection("ltr");
    setSurface("default");
    onReset?.();
  };

  const handleCopyLink = async () => {
    const url = getShareUrl?.();
    if (url) await copy(url);
  };

  const inspector = (
    <aside className="flex flex-col max-h-130" aria-label={resolvedInspectorTitle}>
      <div className="px-lg py-md flex flex-wrap items-center justify-between gap-sm">
        <div className="flex items-center gap-sm">
          <Heading level={2} size="h5">
            {resolvedInspectorTitle}
          </Heading>
          {propsCount !== undefined && <Badge density="ultra">{propsCount}</Badge>}
        </div>
        <div className="flex items-center gap-2xs">
          {getShareUrl && (
            <Button
              type="button"
              variant="ghost"
              density="ultra"
              iconOnly
              data-testid="playground-share"
              aria-label={hasCopied ? "Playground link copied" : "Copy playground link"}
              title={hasCopied ? "Playground link copied" : "Copy playground link"}
              onClick={handleCopyLink}
            >
              {hasCopied ? <Check size={12} /> : <Link2 size={12} />}
            </Button>
          )}
          {onReset && (
            <Button
              type="button"
              variant="ghost"
              density="ultra"
              onClick={handleReset}
              leftSlot={<RotateCcw size={12} />}
            >
              Reset
            </Button>
          )}
        </div>
      </div>
      <Separator />
      <span role="status" aria-live="polite" className="sr-only">
        {hasCopied ? "Playground link copied to clipboard" : ""}
      </span>

      <ScrollArea className="min-h-0 flex-1 shin-docs-divider-list">{controls}</ScrollArea>
    </aside>
  );

  return (
    <>
      <Card className="mb-2xl" data-testid="playground-card">
        <SplitPanes
          orientation="horizontal"
          resizePane="second"
          stackBelow="lg"
          defaultSize={INSPECTOR_DEFAULT_SIZE}
          minSize={INSPECTOR_MIN_SIZE}
          handleLabel={`Resize ${resolvedInspectorTitle}`}
          className="min-h-95"
          first={
            <section
              className="shin-docs-playground-canvas p-lg lg:p-2xl min-h-50 lg:min-h-0 h-full flex flex-col gap-md"
              data-surface={surface}
              aria-label="Playground preview"
            >
              <fieldset
                className="w-full flex items-center justify-end gap-2xs"
                aria-label="Preview canvas options"
              >
                <Button
                  type="button"
                  variant={direction === "rtl" ? "soft" : "ghost"}
                  density="ultra"
                  aria-pressed={direction === "rtl"}
                  aria-label={`${direction.toUpperCase()} preview direction`}
                  title="Toggle right-to-left preview direction"
                  onClick={() => setDirection((prev) => (prev === "ltr" ? "rtl" : "ltr"))}
                  leftSlot={<Languages size={12} aria-hidden="true" />}
                >
                  {direction.toUpperCase()}
                </Button>
                <Button
                  type="button"
                  variant={surface === "subtle" ? "soft" : "ghost"}
                  density="ultra"
                  aria-pressed={surface === "subtle"}
                  aria-label="Surface preview background"
                  title="Toggle subtle preview background"
                  onClick={() => setSurface((prev) => (prev === "default" ? "subtle" : "default"))}
                  leftSlot={<Contrast size={12} aria-hidden="true" />}
                >
                  Surface
                </Button>
              </fieldset>

              <div
                dir={direction}
                className="w-full flex-1 flex flex-col items-center justify-center gap-md"
              >
                {preview}
              </div>
            </section>
          }
          second={inspector}
        />
      </Card>

      {codeSnippet && (
        <CodeBlock code={codeSnippet} language="tsx" filename={componentName ?? "Component"} />
      )}
    </>
  );
}
