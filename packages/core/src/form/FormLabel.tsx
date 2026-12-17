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
  id: providedId,
  htmlFor: providedHtmlFor,
  ...props
}: FormLabelProps) {
  const { id, labelId, setHasLabel, setLabelId, setRequired } = useFormFieldContext();
  const htmlFor = providedHtmlFor || id;

  // Propagate label presence/id and required semantics to the control.
  useEffect(() => {
    setHasLabel(true);
    setLabelId(providedId);
    return () => {
      setHasLabel(false);
      setLabelId(undefined);
    };
  }, [providedId, setHasLabel, setLabelId]);

  useEffect(() => {
    setRequired(Boolean(required));
    return () => setRequired(false);
  }, [required, setRequired]);

  return (
    <label
      id={providedId || labelId}
      htmlFor={htmlFor}
      className={cn("shin-form-label", className)}
      {...props}
    >
      {children}
      {required && (
        <span className="shin-form-required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
