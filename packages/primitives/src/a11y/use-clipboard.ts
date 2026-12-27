import { TIMING } from "@punctul/shared/constants";
import { useCallback, useEffect, useRef, useState } from "react";

const OFFSCREEN_OFFSET = "-9999px";

export interface UseClipboardOptions {
  timeout?: number;
}

export interface UseClipboardReturn {
  copy: (text: string) => Promise<boolean>;
  hasCopied: boolean;
  error: Error | null;
  reset: () => void;
}

/**
 * Copies text to the user's clipboard using the Clipboard API with legacy fallback.
 * Automatically resets `hasCopied` after the specified timeout.
 */
export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const { timeout = TIMING.CopyFeedbackTimeout } = options;
  const [hasCopied, setHasCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seqRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      seqRef.current += 1;
      clearTimer();
    };
  }, [clearTimer]);

  const reset = useCallback(() => {
    seqRef.current += 1;
    clearTimer();
    setHasCopied(false);
    setError(null);
  }, [clearTimer]);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const seq = ++seqRef.current;
      clearTimer();

      if (typeof window === "undefined") {
        setError(new Error("Clipboard is not available in non-browser environment."));
        return false;
      }

      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          // Fallback for older browsers or insecure origins
          const textArea = document.createElement("textarea");
          textArea.value = text;
          textArea.style.position = "fixed";
          textArea.style.left = OFFSCREEN_OFFSET;
          textArea.style.top = OFFSCREEN_OFFSET;
          textArea.setAttribute("readonly", "");
          document.body.appendChild(textArea);
          try {
            textArea.select();
            const successful = document.execCommand("copy");
            if (!successful) {
              throw new Error("Fallback copy command failed.");
            }
          } finally {
            if (textArea.parentNode) {
              textArea.parentNode.removeChild(textArea);
            }
          }
        }

        if (seq !== seqRef.current) return false;

        setHasCopied(true);
        setError(null);

        if (timeout > 0) {
          timeoutRef.current = setTimeout(() => {
            if (seq === seqRef.current) {
              setHasCopied(false);
              timeoutRef.current = null;
            }
          }, timeout);
        }

        return true;
      } catch (err) {
        if (seq !== seqRef.current) return false;
        const copyError = err instanceof Error ? err : new Error(String(err));
        setError(copyError);
        setHasCopied(false);
        return false;
      }
    },
    [clearTimer, timeout],
  );

  return { copy, hasCopied, error, reset };
}
