"use client";

import { useClipboard } from "@punctul/primitives/a11y";
import { useStickToBottom } from "@punctul/primitives/performance";
import { parseAnsi, stripAnsi } from "@punctul/shared/ansi";
import { cn } from "@punctul/shared/style";
import { normalizeSearchText } from "@punctul/shared/text";
import { type CSSProperties, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../button";
import { Input } from "../input";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { VirtualList } from "../virtual-list";
import type { LogLevel, LogLine, LogViewerProps } from "./types";

const LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error"];
// Module-level so VirtualList sees a stable function; wrapped lines are measured.
const estimateLineHeight = () => 22;

/** Wraps each occurrence of `needle` (already lower case) in `<mark>`. */
function highlight(text: string, needle: string) {
  if (!needle) return text;
  const haystack = text.toLowerCase();
  const parts = [];
  let from = 0;
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, from)) {
    parts.push(
      text.slice(from, at),
      <mark key={at} className="shin-log-viewer-mark">
        {text.slice(at, at + needle.length)}
      </mark>,
    );
    from = at + needle.length;
  }
  parts.push(text.slice(from));
  return parts;
}

const lineKey = (line: LogLine) => line.id;

// Lines are immutable, so each is normalized once however often the buffer grows.
const searchTexts = new WeakMap<LogLine, string>();
function searchText(line: LogLine): string {
  let text = searchTexts.get(line);
  if (text === undefined) {
    text = normalizeSearchText(stripAnsi(line.message));
    searchTexts.set(line, text);
  }
  return text;
}

const plainText = (line: LogLine): string =>
  [line.time, line.level?.toUpperCase(), stripAnsi(line.message)].filter(Boolean).join(" ");

/** ShinUI LogViewer: a virtualized, searchable console that follows new output. */
export function LogViewer({
  lines,
  height = 360,
  followTail = true,
  actions,
  emptyContent = "No log lines",
  labels,
  className,
  ...props
}: LogViewerProps) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string>("all");
  const deferredQuery = useDeferredValue(query);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ref: stickRef, isAtBottom, scrollToBottom } = useStickToBottom({ enabled: followTail });
  const { copy, hasCopied } = useClipboard();

  useEffect(() => {
    stickRef(containerRef.current);
  }, [stickRef]);

  const shown = useMemo(() => {
    const needle = normalizeSearchText(deferredQuery).trim();
    if (level === "all" && !needle) return lines;
    return lines.filter(
      (line) =>
        (level === "all" || line.level === level) && (!needle || searchText(line).includes(needle)),
    );
  }, [lines, level, deferredQuery]);

  // shortcut: matches split across two ANSI colors, or found only by ignoring
  // accents, filter the line but are not highlighted.
  const mark = deferredQuery.trim().toLowerCase();

  return (
    <div className={cn("shin-log-viewer", className)} {...props}>
      <div className="shin-log-viewer-toolbar">
        <Input
          type="search"
          density="compact"
          className="shin-log-viewer-search"
          aria-label={labels?.search ?? "Search logs"}
          placeholder={labels?.search ?? "Search logs"}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ToggleGroup
          type="single"
          density="compact"
          aria-label={labels?.levelFilter ?? "Log level"}
          value={level}
          onValueChange={(next) => setLevel(next || "all")}
        >
          <ToggleGroupItem value="all">{labels?.allLevels ?? "All"}</ToggleGroupItem>
          {LEVELS.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {labels?.levels?.[item] ?? item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="shin-log-viewer-count">
          {labels?.lineCount?.(shown.length, lines.length) ??
            `${shown.length} of ${lines.length} lines`}
        </span>
        <Button
          variant="ghost"
          density="compact"
          disabled={shown.length === 0}
          onClick={() => copy(shown.map(plainText).join("\n"))}
        >
          {hasCopied ? (labels?.copied ?? "Copied") : (labels?.copy ?? "Copy")}
        </Button>
        {!isAtBottom && (
          <Button variant="outline" density="compact" onClick={() => scrollToBottom()}>
            {labels?.jumpToLatest ?? "Jump to latest"}
          </Button>
        )}
        {actions}
      </div>
      {/* Always dark, so the ANSI palette stays readable in either theme. */}
      <VirtualList
        data={shown}
        data-theme="dark"
        containerRef={containerRef}
        itemHeight={estimateLineHeight}
        getKey={lineKey}
        resetKey={`${level}|${deferredQuery}`}
        label={labels?.region ?? "Log output"}
        emptyContent={emptyContent}
        className="shin-log-viewer-output"
        style={{ height }}
      >
        {(line) => (
          <div className="shin-log-viewer-line" data-level={line.level}>
            {line.time && <span className="shin-log-viewer-time">{line.time}</span>}
            {line.level && (
              <span className="shin-log-viewer-level">
                {labels?.levels?.[line.level] ?? line.level}
              </span>
            )}
            <span className="shin-log-viewer-message">
              {parseAnsi(line.message).map((segment, index) => (
                <span
                  key={index}
                  data-bold={segment.bold || undefined}
                  data-dim={segment.dim || undefined}
                  data-italic={segment.italic || undefined}
                  data-underline={segment.underline || undefined}
                  data-tint={(segment.fg && !segment.bg) || undefined}
                  style={
                    {
                      "--shin-log-ansi": segment.fg ?? undefined,
                      backgroundColor: segment.bg ?? undefined,
                    } as CSSProperties
                  }
                >
                  {highlight(segment.text, mark)}
                </span>
              ))}
            </span>
          </div>
        )}
      </VirtualList>
    </div>
  );
}
