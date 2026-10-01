"use client";

import { cn } from "@punctul/shared/style";
import { useEffect } from "react";
import { useFormFieldContext } from "./FormContext";
import type { FormLabelProps } from "./types";

/**
 * Accessible label component automatically linked to the input's generated ID.
 */
export function FormLabel({
  className,
  required,
  children,
  htmlFor: providedHtmlFor,
  ...props
}: FormLabelProps) {
  const { id, setRequired } = useFormFieldContext();
  const htmlFor = providedHtmlFor || id;

  // Propagate required semantics to the control (`aria-required`).
  useEffect(() => {
    setRequired(Boolean(required));
    return () => setRequired(false);
  }, [required, setRequired]);

  return (
    <label htmlFor={htmlFor} className={cn("shin-form-label", className)} {...props}>
      {children}
      {required && (
        <span className="shin-form-required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
