"use client";

import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { DropzoneProps, FileRejection } from "./types";

function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Number(kb.toFixed(kb < 10 ? 1 : 0))} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${Number(mb.toFixed(mb < 10 ? 1 : 0))} MB`;
  const gb = mb / 1024;
  return `${Number(gb.toFixed(1))} GB`;
}

function matchMimeOrExtension(file: File, acceptPattern: string): boolean {
  const patterns = acceptPattern
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (patterns.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const fileType = (file.type.split(";")[0] ?? "").trim().toLowerCase();

  return patterns.some((p) => {
    if (p === "*/*") return true;
    if (p.startsWith(".")) {
      return fileName.endsWith(p);
    }
    if (p.endsWith("/*")) {
      const basePrefix = p.slice(0, -1);
      return fileType.startsWith(basePrefix);
    }
    return fileType === p;
  });
}

/**
 * ShinUI Dropzone.
 * Lightweight, accessible HTML5 Drag & Drop file uploader.
 */
export function Dropzone({
  accept,
  maxSize,
  minSize,
  maxFiles,
  multiple = true,
  disabled = false,
  density,
  clickToBrowse = true,
  name,
  labels,
  onDrop,
  onReject,
  className,
  children,
  onClick,
  onKeyDown,
  onDragEnter,
  onDragOver,
  onDragLeave,
  ...props
}: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isDragReject, setIsDragReject] = useState(false);
  const [rejectionMessage, setRejectionMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);

  const acceptString = Array.isArray(accept) ? accept.join(",") : accept;

  const validateFiles = (files: File[], event?: DragEvent<HTMLDivElement>) => {
    const accepted: File[] = [];
    const rejections: FileRejection[] = [];

    // `multiple={false}` behaves as a hard cap of one file, independent of `maxFiles`.
    const rawLimit = multiple ? maxFiles : 1;
    const limit =
      rawLimit !== undefined && Number.isFinite(rawLimit)
        ? Math.max(0, Math.trunc(rawLimit))
        : undefined;

    if (limit !== undefined && files.length > limit) {
      const message =
        labels?.tooManyFiles?.(limit) ??
        (multiple
          ? `Cannot upload more than ${limit} files.`
          : "Only a single file can be uploaded.");
      for (const file of files.slice(limit)) {
        rejections.push({
          file,
          errors: [{ code: "too-many-files", message }],
        });
      }
    }

    const processFiles = limit !== undefined ? files.slice(0, limit) : files;

    for (const file of processFiles) {
      const errors: FileRejection["errors"] = [];

      if (acceptString && !matchMimeOrExtension(file, acceptString)) {
        errors.push({
          code: "file-invalid-type",
          message:
            labels?.invalidType?.(file) ?? `File type ${file.type || file.name} is not accepted.`,
        });
      }

      if (maxSize !== undefined && file.size > maxSize) {
        errors.push({
          code: "file-too-large",
          message:
            labels?.tooLarge?.(file, maxSize) ??
            `File size exceeds max limit of ${formatByteSize(maxSize)}.`,
        });
      }

      if (minSize !== undefined && file.size < minSize) {
        errors.push({
          code: "file-too-small",
          message:
            labels?.tooSmall?.(file, minSize) ??
            `File size is smaller than min limit of ${formatByteSize(minSize)}.`,
        });
      }

      if (errors.length > 0) {
        rejections.push({ file, errors });
      } else {
        accepted.push(file);
      }
    }

    if (accepted.length > 0) {
      // When `name` is set, keep accepted files attached to the hidden input
      // so native <form> submission actually transmits them.
      if (name && inputRef.current && typeof DataTransfer !== "undefined") {
        try {
          const transfer = new DataTransfer();
          for (const file of accepted) transfer.items.add(file);
          inputRef.current.files = transfer.files;
        } catch {
          // If syncing the accepted subset fails, clear the input when any file
          // was rejected so a rejected file is never submitted natively.
          if (rejections.length > 0) {
            inputRef.current.value = "";
          }
        }
      }
      onDrop?.(accepted, event);
    } else if (!event && name && inputRef.current) {
      // Browsing put the rejected files in the input; a drop did not, so it keeps earlier ones.
      inputRef.current.value = "";
    }
    if (rejections.length > 0) {
      setRejectionMessage(rejections[0]?.errors[0]?.message ?? "Some files were rejected.");
      onReject?.(rejections);
    } else {
      setRejectionMessage(null);
    }
  };

  // Live drop-rejection hint. Extension-only patterns need a filename, which
  // drag items do not expose, so rejection is only inferred from MIME patterns.
  const dragContainsRejectedFiles = (e: DragEvent<HTMLDivElement>): boolean => {
    if (!acceptString) return false;
    const patterns = acceptString.split(",").map((pattern) => pattern.trim().toLowerCase());
    if (patterns.some((pattern) => pattern.startsWith("."))) return false;

    const items = Array.from(e.dataTransfer?.items ?? []).filter((item) => item.kind === "file");
    if (items.length === 0) return false;

    return items.every((item) => {
      const type = item.type.toLowerCase();
      if (!type) return false;
      return !matchMimeOrExtension({ type, name: "" } as File, acceptString);
    });
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    dragDepthRef.current += 1;
    setIsDragActive(true);
    setIsDragReject(dragContainsRejectedFiles(e));
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragActive(true);
    setIsDragReject(dragContainsRejectedFiles(e));
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current > 0) return;
    setIsDragActive(false);
    setIsDragReject(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    dragDepthRef.current = 0;
    setIsDragActive(false);
    setIsDragReject(false);

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      validateFiles(files, e);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      validateFiles(files);
      // Only reset input value when no `name` is set; named inputs must retain
      // their selected files for native `<form>` submission.
      if (!name) {
        e.target.value = "";
      }
    }
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target;
    // The zone itself has role="button"; only a nested control should opt out.
    const interactive =
      target instanceof Element
        ? target.closest("button, a, input, select, textarea, [role='button']")
        : null;
    if (interactive && interactive !== event.currentTarget) return;
    inputRef.current?.click();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Keys pressed on a nested control belong to that control, not the zone.
    if (e.target !== e.currentTarget) return;
    if (e.key === KEYS.Enter || e.key === KEYS.Space) {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  // A drag released outside the window never fires `dragleave` on the zone, so
  // reset the drag state on a global drop/dragend.
  useEffect(() => {
    if (!isDragActive) return;
    const reset = () => {
      dragDepthRef.current = 0;
      setIsDragActive(false);
      setIsDragReject(false);
    };
    window.addEventListener("drop", reset);
    window.addEventListener("dragend", reset);
    return () => {
      window.removeEventListener("drop", reset);
      window.removeEventListener("dragend", reset);
    };
  }, [isDragActive]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: role is a button only when clickToBrowse; drop-only mode still hosts drag/drop handlers
    <div
      role={clickToBrowse ? "button" : undefined}
      tabIndex={clickToBrowse ? (disabled ? -1 : 0) : undefined}
      aria-disabled={clickToBrowse ? disabled : undefined}
      className={cn("shin-dropzone", className)}
      data-density={density}
      data-clickable={clickToBrowse ? "true" : "false"}
      data-state={isDragActive ? "active" : undefined}
      data-reject={isDragReject ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      onClick={clickToBrowse ? composeEventHandlers(onClick, handleClick) : onClick}
      onKeyDown={clickToBrowse ? composeEventHandlers(onKeyDown, handleKeyDown) : onKeyDown}
      onDragEnter={composeEventHandlers(onDragEnter, handleDragEnter)}
      onDragOver={composeEventHandlers(onDragOver, handleDragOver)}
      onDragLeave={composeEventHandlers(onDragLeave, handleDragLeave)}
      onDrop={handleDrop}
      {...props}
    >
      {(clickToBrowse || Boolean(name)) && (
        <input
          ref={inputRef}
          type="file"
          name={name}
          accept={acceptString}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          className="shin-dropzone-input"
          onChange={handleInputChange}
          // `input.click()` bubbles; without this the parent onClick re-enters
          // and calls `input.click()` again (unbounded recursion).
          onClick={(e) => e.stopPropagation()}
          aria-hidden="true"
        />
      )}
      {typeof children === "function" ? (
        children({ isDragActive, isDragReject, disabled })
      ) : children ? (
        children
      ) : (
        <div className="shin-dropzone-placeholder">
          <svg
            className="shin-dropzone-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" x2="12" y1="3" y2="15" />
          </svg>
          <div className="shin-dropzone-title">
            {isDragActive
              ? (labels?.drop ?? "Drop the files here...")
              : clickToBrowse
                ? (labels?.browse ?? "Drag & drop files here, or click to browse")
                : (labels?.dropOnly ?? "Drag & drop files here")}
          </div>
          <div className="shin-dropzone-subtitle">
            {acceptString
              ? (labels?.supported?.(acceptString) ?? `Supported: ${acceptString}`)
              : (labels?.anyFile ?? "Upload any file")}
          </div>
        </div>
      )}
      {rejectionMessage && (
        <div className="shin-dropzone-rejection" role="alert">
          {rejectionMessage}
        </div>
      )}
    </div>
  );
}
