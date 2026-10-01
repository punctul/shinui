"use client";

import { cn } from "@punctul/shared/style";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { FormFieldContext, type FormFieldContextValue, useFormContext } from "./FormContext";
import type { FormFieldProps } from "./types";

/**
 * Scoped container for a single form field.
 * Coordinates IDs, accessible attributes, and error states between Label, Control, and Message.
 */
export function FormField({ name, className, children, id: providedId, ...props }: FormFieldProps) {
  const { formId, getFieldError, subscribeField } = useFormContext();

  const id = providedId || `${formId}-${name}`;
  const errorId = `${id}-error`;
  const descriptionId = `${id}-description`;

  const subscribe = useCallback(
    (listener: () => void) => subscribeField(name, listener),
    [name, subscribeField],
  );
  const getErrorSnapshot = useCallback(() => getFieldError(name), [name, getFieldError]);
  // Only this field re-renders when its own error changes.
  const error = useSyncExternalStore(subscribe, getErrorSnapshot, () => undefined);
  const isInvalid = Boolean(error);

  const [hasDescription, setHasDescription] = useState(false);
  const [required, setRequired] = useState(false);

  const contextValue: FormFieldContextValue = useMemo(
    () => ({
      name,
      id,
      errorId,
      descriptionId,
      error,
      isInvalid,
      hasDescription,
      setHasDescription,
      required,
      setRequired,
    }),
    [descriptionId, error, errorId, hasDescription, id, isInvalid, name, required],
  );

  return (
    <FormFieldContext value={contextValue}>
      <div
        className={cn("shin-form-field", className)}
        data-invalid={isInvalid ? "true" : undefined}
        {...props}
      >
        {children}
      </div>
    </FormFieldContext>
  );
}
