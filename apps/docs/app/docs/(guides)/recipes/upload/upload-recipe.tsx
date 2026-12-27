"use client";

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge, type BadgeVariant } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Dropzone, type FileRejection } from "@punctul/core/dropzone";
import { EmptyState } from "@punctul/core/empty-state";
import { List, ListItem } from "@punctul/core/list";
import { Progress } from "@punctul/core/progress";
import { InlineCode, Text } from "@punctul/core/typography";
import { VisuallyHidden } from "@punctul/core/visually-hidden";
import type { ShinColorProp } from "@punctul/tokens";
import { useEffect, useRef, useState } from "react";

type UploadStatus = "queued" | "uploading" | "done" | "error";

interface UploadEntry {
  id: string;
  name: string;
  size: number;
  status: UploadStatus;
  progress: number;
  attempt: number;
  failFirstAttempt: boolean;
  error: string | null;
}

interface RejectedFile {
  id: string;
  name: string;
  messages: string[];
}

const MAX_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 4;
const MAX_CONCURRENT = 2;
const TICK_MS = 140;
const FAILURE_PROGRESS = 60;
const SIMULATED_ERROR = "Simulated network failure. Retry to upload again.";

const STATUS_META: Record<
  UploadStatus,
  {
    label: string;
    badge: BadgeVariant;
    color: ShinColorProp | undefined;
    progress: ShinColorProp | undefined;
  }
> = {
  queued: { label: "Queued", badge: "outline", color: undefined, progress: "primary" },
  uploading: { label: "Uploading", badge: "soft", color: "info", progress: "primary" },
  done: { label: "Done", badge: "soft", color: "success", progress: "success" },
  error: { label: "Failed", badge: "soft", color: "danger", progress: "danger" },
};

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Number(kb.toFixed(kb < 10 ? 1 : 0))} KB`;
  const mb = kb / 1024;
  return `${Number(mb.toFixed(mb < 10 ? 1 : 0))} MB`;
}

function stepForSize(size: number): number {
  const megabytes = size / (1024 * 1024);
  return Math.min(18, 5 + Math.round(megabytes * 2));
}

/**
 * Client island for the file upload recipe: a Dropzone feeding a local upload
 * queue with concurrency limits, simulated progress, one retryable failure, and
 * rejection feedback. Nothing is fetched or persisted.
 */
export function UploadRecipe() {
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const [rejections, setRejections] = useState<RejectedFile[]>([]);
  const nextIdRef = useRef(0);

  const hasPendingWork = entries.some(
    (entry) => entry.status === "queued" || entry.status === "uploading",
  );

  useEffect(() => {
    if (!hasPendingWork) return;
    const interval = setInterval(() => {
      setEntries((previous) => {
        let availableSlots =
          MAX_CONCURRENT - previous.filter((entry) => entry.status === "uploading").length;
        const promoted = previous.map((entry) => {
          if (entry.status !== "queued" || availableSlots <= 0) return entry;
          availableSlots -= 1;
          return { ...entry, status: "uploading" as const };
        });

        return promoted.map((entry) => {
          if (entry.status !== "uploading") return entry;
          const nextProgress = Math.min(100, entry.progress + stepForSize(entry.size));
          if (entry.failFirstAttempt && entry.attempt === 1 && nextProgress >= FAILURE_PROGRESS) {
            return {
              ...entry,
              status: "error" as const,
              progress: FAILURE_PROGRESS,
              error: SIMULATED_ERROR,
            };
          }
          if (nextProgress >= 100) {
            return { ...entry, status: "done" as const, progress: 100 };
          }
          return { ...entry, progress: nextProgress };
        });
      });
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [hasPendingWork]);

  const handleDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const additions = acceptedFiles.map<UploadEntry>((file) => {
      nextIdRef.current += 1;
      return {
        id: `upload-${nextIdRef.current}`,
        name: file.name,
        size: file.size,
        status: "queued",
        progress: 0,
        attempt: 1,
        failFirstAttempt: file.name.trimStart().toLowerCase().startsWith("fail"),
        error: null,
      };
    });
    setRejections([]);
    setEntries((previous) => [...previous, ...additions]);
  };

  const handleReject = (fileRejections: FileRejection[]) => {
    setRejections(
      fileRejections.map((rejection) => {
        nextIdRef.current += 1;
        return {
          id: `reject-${nextIdRef.current}`,
          name: rejection.file.name,
          messages: rejection.errors.map((error) => error.message),
        };
      }),
    );
  };

  const handleRetry = (id: string) => {
    setEntries((previous) =>
      previous.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: "queued",
              progress: 0,
              attempt: entry.attempt + 1,
              error: null,
            }
          : entry,
      ),
    );
  };

  const handleRemove = (id: string) => {
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
  };

  const handleClearAll = () => {
    setEntries([]);
    setRejections([]);
  };

  const activeCount = entries.filter(
    (entry) => entry.status === "queued" || entry.status === "uploading",
  ).length;
  const doneCount = entries.filter((entry) => entry.status === "done").length;
  const failedCount = entries.filter((entry) => entry.status === "error").length;
  const overallProgress =
    entries.length === 0
      ? 0
      : Math.round(
          entries.reduce(
            (sum, entry) => sum + (entry.status === "done" ? 100 : entry.progress),
            0,
          ) / entries.length,
        );
  const fileNoun = entries.length === 1 ? "file" : "files";
  const summary = `${entries.length} ${fileNoun} · ${activeCount} active · ${doneCount} done · ${failedCount} failed`;
  const liveMessage =
    entries.length === 0
      ? "Upload queue is empty."
      : failedCount > 0
        ? `${failedCount} of ${entries.length} ${fileNoun} failed. Use Retry to try again.`
        : doneCount === entries.length
          ? `All ${entries.length} ${fileNoun} uploaded.`
          : `${doneCount} of ${entries.length} ${fileNoun} uploaded.`;

  return (
    <div className="space-y-lg">
      <Dropzone
        accept="image/*,.pdf,.csv"
        multiple
        maxSize={MAX_SIZE}
        maxFiles={MAX_FILES}
        onDrop={handleDrop}
        onReject={handleReject}
        labels={{
          supported: () => "PNG, JPG, PDF, or CSV up to 10 MB each; up to 4 files per drop",
        }}
      />

      {rejections.length > 0 ? (
        <Alert variant="soft" color="danger" density="compact" live>
          <AlertTitle>Some files were rejected</AlertTitle>
          <AlertDescription>
            <List marker="disc" density="compact" size="sm" tone="muted">
              {rejections.map((rejection) => (
                <ListItem key={rejection.id}>
                  {rejection.name}: {rejection.messages.join(" ")}
                </ListItem>
              ))}
            </List>
          </AlertDescription>
        </Alert>
      ) : null}

      <Card density="compact">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <CardTitle>Upload queue</CardTitle>
            <Button
              variant="outline"
              density="compact"
              disabled={entries.length === 0 && rejections.length === 0}
              onClick={handleClearAll}
            >
              Clear all
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-md">
          <div className="flex flex-wrap items-center justify-between gap-sm">
            <Text as="p" variant="muted">
              {summary}
            </Text>
            <Text as="p" variant="caption" color="muted">
              Tip: a file whose name starts with <InlineCode color="muted">fail</InlineCode> fails
              once; Retry succeeds.
            </Text>
          </div>

          <VisuallyHidden role="status" live="polite">
            {liveMessage}
          </VisuallyHidden>

          {entries.length === 0 ? (
            <EmptyState variant="dashed">
              <EmptyState.Title as="h4">No files in the queue</EmptyState.Title>
              <EmptyState.Description>
                Drop files on the zone above or click it to browse. Accepted files start uploading
                right away.
              </EmptyState.Description>
            </EmptyState>
          ) : (
            <div className="space-y-md">
              <Progress
                value={overallProgress}
                max={100}
                density="compact"
                label="Overall queue progress"
                showValue
              />
              <List marker="none" density="default" className="shin-docs-divider-list">
                {entries.map((entry) => {
                  const meta = STATUS_META[entry.status];
                  return (
                    <ListItem key={entry.id} className="space-y-xs py-sm">
                      <div className="flex flex-wrap items-start justify-between gap-sm">
                        <div className="min-w-0 flex-1 space-y-2xs">
                          <Text as="span" variant="semibold" truncate className="block">
                            {entry.name}
                          </Text>
                          <Text as="span" variant="caption" color="muted">
                            {formatBytes(entry.size)}
                            {entry.attempt > 1 ? ` · attempt ${entry.attempt}` : ""}
                          </Text>
                        </div>
                        <div className="flex flex-wrap items-center gap-xs">
                          <Badge variant={meta.badge} density="compact" color={meta.color} dot>
                            {meta.label}
                          </Badge>
                          {entry.status === "error" ? (
                            <Button
                              variant="soft"
                              color="danger"
                              density="compact"
                              aria-label={`Retry ${entry.name}`}
                              onClick={() => handleRetry(entry.id)}
                            >
                              Retry
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            density="compact"
                            aria-label={`Remove ${entry.name}`}
                            onClick={() => handleRemove(entry.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>

                      <Progress
                        value={entry.progress}
                        max={100}
                        density="compact"
                        color={meta.progress}
                        label={`Upload progress for ${entry.name}`}
                        showValue
                      />

                      {entry.status === "error" && entry.error ? (
                        <Text as="p" variant="caption" color="danger">
                          {entry.error}
                        </Text>
                      ) : null}
                    </ListItem>
                  );
                })}
              </List>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
