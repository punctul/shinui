"use client";

import { cn } from "@punctul/shared/style";
import { useEffect } from "react";
import { useFormFieldContext } from "./FormContext";
import type { FormMessageProps } from "./types";

/**
 * Accessible error message component.
 * Automatically displays errors from client validation, HTML5 constraints, or Server Actions.
 */
export function FormMessage({
  className,
  children,
  error: errorProp,
  id: providedId,
  ...props
}: FormMessageProps) {
  const { errorId, error: contextError, setErrorId } = useFormFieldContext();
  const id = providedId || errorId;
  const activeError = errorProp || contextError;
  const hasContent = Boolean(activeError || children);

  // Register the rendered message id so the control's error ARIA attributes stay wired.
  useEffect(() => {
    if (!hasContent) return undefined;
    setErrorId(providedId);
    return () => setErrorId(undefined);
  }, [hasContent, providedId, setErrorId]);

  if (!hasContent) {
    return null;
  }

  const content = children || activeError;

  return (
    <p
      id={id}
      // Only treat genuine errors as an assertive alert; static helper text
      // passed via `children` must not be announced on mount.
      role={activeError ? "alert" : undefined}
      className={cn("shin-form-message", className)}
      {...props}
    >
      {content}
    </p>
  );
}
