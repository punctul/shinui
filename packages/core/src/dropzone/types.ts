import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, DragEvent, ReactNode } from "react";

export type DropzoneDensity = ShinDensity;

export interface FileRejection {
  file: File;
  errors: {
    code: "file-too-large" | "file-too-small" | "file-invalid-type" | "too-many-files";
    message: string;
  }[];
}

export interface DropzoneLabels {
  /** Prompt when clicking opens the file dialog (default text includes "click to browse"). */
  browse?: string;
  /** Prompt when `clickToBrowse` is false and the zone only accepts drops. */
  dropOnly?: string;
  /** Prompt while a file is dragged over the zone. */
  drop?: string;
  /** Subtitle when no `accept` filter is set. */
  anyFile?: string;
  /** Subtitle when an `accept` filter is set. */
  supported?: (accept: string) => string;
  tooManyFiles?: (limit: number) => string;
  invalidType?: (file: File) => string;
  tooLarge?: (file: File, max: number) => string;
  tooSmall?: (file: File, min: number) => string;
}

export interface DropzoneProps extends Omit<ComponentProps<"div">, "onDrop" | "children"> {
  accept?: string | string[];
  maxSize?: number; // bytes
  minSize?: number; // bytes
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  density?: DropzoneDensity;
  /**
   * Open the native file dialog on click and expose button semantics.
   * Set false for a drop-only surface (e.g. a canvas that owns its clicks).
   */
  clickToBrowse?: boolean;
  /** Form field name for the click-to-browse input; ignored when `clickToBrowse` is false. */
  name?: string;
  labels?: DropzoneLabels;
  /** Second argument is the drop event, so callers can read pointer coordinates. */
  onDrop?: (acceptedFiles: File[], event?: DragEvent<HTMLDivElement>) => void;
  onReject?: (rejections: FileRejection[]) => void;
  children?:
    | ReactNode
    | ((state: { isDragActive: boolean; isDragReject: boolean; disabled: boolean }) => ReactNode);
}
