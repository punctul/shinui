"use client";

import { isBrowser } from "@punctul/shared/dom";
import { useCallback, useEffect, useRef, useState } from "react";

export interface UseFilePickerOptions {
  accept?: string | string[];
  multiple?: boolean;
}

export interface UseFilePickerReturn {
  open: () => Promise<File[] | null>;
  busy: boolean;
}

/**
 * Opens the native file picker and resolves the chosen files, or `null` when
 * the dialog is cancelled. Uses a transient hidden input; it never uploads or
 * parses the files.
 *
 * shortcut: no File System Access API — a hidden input covers every target;
 * upgrade when directory handles or save pickers are required.
 */
export function useFilePicker({
  accept,
  multiple = false,
}: UseFilePickerOptions = {}): UseFilePickerReturn {
  const [busy, setBusy] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const acceptString = Array.isArray(accept) ? accept.join(",") : accept;

  const open = useCallback((): Promise<File[] | null> => {
    if (cleanupRef.current || !isBrowser) return Promise.resolve(null);

    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      if (acceptString) input.accept = acceptString;
      input.multiple = multiple;
      input.style.display = "none";
      document.body.append(input);

      let settled = false;

      const finish = (files: File[] | null) => {
        if (settled) return;
        settled = true;
        input.removeEventListener("change", handleChange);
        input.removeEventListener("cancel", handleCancel);
        input.remove();
        cleanupRef.current = null;
        setBusy(false);
        resolve(files);
      };

      const readFiles = (): File[] | null => (input.files?.length ? Array.from(input.files) : null);
      const handleChange = () => finish(readFiles());
      const handleCancel = () => finish(null);

      input.addEventListener("change", handleChange);
      input.addEventListener("cancel", handleCancel);
      cleanupRef.current = () => finish(null);

      setBusy(true);
      try {
        input.click();
      } catch {
        finish(null);
      }
    });
  }, [acceptString, multiple]);

  useEffect(() => () => cleanupRef.current?.(), []);

  return { open, busy };
}
