"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { SplitPanes } from "@punctul/core/resizable";
import { ScrollArea } from "@punctul/core/scroll-area";
import { Separator } from "@punctul/core/separator";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Heading, Text } from "@punctul/core/typography";
import { VisuallyHidden } from "@punctul/core/visually-hidden";
import { useClipboard } from "@punctul/primitives/a11y";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import {
  Check,
  Contrast,
  Languages,
  Link2,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  Tablet,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { usePlaygroundCli } from "./playground-cli-context";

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
  const [previewTheme, setPreviewTheme] = useState<"inherit" | "light" | "dark">("inherit");
  const [viewport, setViewport] = useState<"full" | "tablet" | "mobile">("full");
  const [snippetFormat, setSnippetFormat] = useState<"package" | "cli">("package");
  const cliEject = usePlaygroundCli();
  const cliName = cliEject?.replace(/^npx\s+shinui\s+add\s+/, "").trim();
  const { copy, hasCopied } = useClipboard();
  const resolvedInspectorTitle = inspectorTitle ?? "Props Inspector";

  const handleReset = () => {
    setDirection("ltr");
    setSurface("default");
    setPreviewTheme("inherit");
    setViewport("full");
    onReset?.();
  };

  const previewMaxWidth =
    viewport === "mobile" ? "375px" : viewport === "tablet" ? "768px" : "100%";

  const handleCopyLink = async () => {
    const url = getShareUrl?.();
    if (url) await copy(url);
  };

  const inspector = (
    <aside className="flex flex-col max-h-130" aria-label={resolvedInspectorTitle}>
      <div className="px-lg py-md flex flex-wrap items-center justify-between gap-sm">
        <div className="flex items-center gap-sm">
          <Heading level={3} size="h5">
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
              {hasCopied ? <Check size={ICONS.xs} /> : <Link2 size={ICONS.xs} />}
            </Button>
          )}
          {onReset && (
            <Button
              type="button"
              variant="ghost"
              density="ultra"
              onClick={handleReset}
              startSlot={<RotateCcw size={ICONS.xs} />}
            >
              Reset
            </Button>
          )}
        </div>
      </div>
      <Separator />
      <VisuallyHidden live="polite">
        {hasCopied ? "Playground link copied to clipboard" : ""}
      </VisuallyHidden>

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
              data-theme={previewTheme === "inherit" ? undefined : previewTheme}
              aria-label="Playground preview"
            >
              <fieldset
                className="w-full flex flex-wrap items-center justify-end gap-2xs"
                aria-label="Preview canvas options"
              >
                <Button
                  type="button"
                  variant={viewport === "mobile" ? "soft" : "ghost"}
                  density="ultra"
                  iconOnly
                  aria-pressed={viewport === "mobile"}
                  aria-label="Mobile preview width (375px)"
                  title="Mobile (375px)"
                  onClick={() => setViewport((prev) => (prev === "mobile" ? "full" : "mobile"))}
                >
                  <Smartphone size={ICONS.xs} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant={viewport === "tablet" ? "soft" : "ghost"}
                  density="ultra"
                  iconOnly
                  aria-pressed={viewport === "tablet"}
                  aria-label="Tablet preview width (768px)"
                  title="Tablet (768px)"
                  onClick={() => setViewport((prev) => (prev === "tablet" ? "full" : "tablet"))}
                >
                  <Tablet size={ICONS.xs} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant={viewport === "full" ? "soft" : "ghost"}
                  density="ultra"
                  iconOnly
                  aria-pressed={viewport === "full"}
                  aria-label="Full preview width"
                  title="Full width"
                  onClick={() => setViewport("full")}
                >
                  <Monitor size={ICONS.xs} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant={previewTheme !== "inherit" ? "soft" : "ghost"}
                  density="ultra"
                  aria-pressed={previewTheme !== "inherit"}
                  aria-label="Toggle local preview theme"
                  title="Cycle preview theme (inherit / light / dark)"
                  onClick={() =>
                    setPreviewTheme((prev) =>
                      prev === "inherit" ? "dark" : prev === "dark" ? "light" : "inherit",
                    )
                  }
                  startSlot={
                    previewTheme === "dark" ? (
                      <Moon size={ICONS.xs} aria-hidden="true" />
                    ) : (
                      <Sun size={ICONS.xs} aria-hidden="true" />
                    )
                  }
                >
                  {previewTheme === "inherit"
                    ? "Theme"
                    : previewTheme === "dark"
                      ? "Dark"
                      : "Light"}
                </Button>
                <Button
                  type="button"
                  variant={direction === "rtl" ? "soft" : "ghost"}
                  density="ultra"
                  aria-pressed={direction === "rtl"}
                  aria-label={`${direction.toUpperCase()} preview direction`}
                  title="Toggle right-to-left preview direction"
                  onClick={() => setDirection((prev) => (prev === "ltr" ? "rtl" : "ltr"))}
                  startSlot={<Languages size={ICONS.xs} aria-hidden="true" />}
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
                  startSlot={<Contrast size={ICONS.xs} aria-hidden="true" />}
                >
                  Surface
                </Button>
              </fieldset>

              <ScrollArea orientation="horizontal" className="w-full flex-1 flex">
                <div
                  dir={direction}
                  className="mx-auto w-full flex-1 flex flex-col items-center justify-center gap-md"
                  style={{ maxWidth: previewMaxWidth }}
                >
                  {preview}
                </div>
              </ScrollArea>
            </section>
          }
          second={inspector}
        />
      </Card>

      {codeSnippet && (
        <div className="flex flex-col gap-sm">
          {cliName && (
            <div className="flex flex-wrap items-center gap-sm">
              <ToggleGroup
                type="single"
                variant="soft"
                density="ultra"
                value={snippetFormat}
                onValueChange={(next) => {
                  if (next) setSnippetFormat(next as "package" | "cli");
                }}
                aria-label="Snippet format"
              >
                <ToggleGroupItem value="package">Package</ToggleGroupItem>
                <ToggleGroupItem value="cli">CLI</ToggleGroupItem>
              </ToggleGroup>
              {snippetFormat === "cli" && (
                <Text variant="caption">
                  Adds the component source to your project; imports resolve through shinui.json.
                </Text>
              )}
            </div>
          )}
          {snippetFormat === "cli" && cliName ? (
            <CodeBlock
              code={`bunx shinui add ${cliName}`}
              language="bash"
              variant="terminal"
              filename="terminal"
              density="compact"
            />
          ) : (
            <CodeBlock code={codeSnippet} language="tsx" filename={componentName ?? "Component"} />
          )}
        </div>
      )}
    </>
  );
}
