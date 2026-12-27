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
  const defaultLabelId = `${id}-label`;
  const defaultErrorId = `${id}-error`;
  const defaultDescriptionId = `${id}-description`;

  const subscribe = useCallback(
    (listener: () => void) => subscribeField(name, listener),
    [name, subscribeField],
  );
  const getErrorSnapshot = useCallback(() => getFieldError(name), [name, getFieldError]);
  // Only this field re-renders when its own error changes.
  const error = useSyncExternalStore(subscribe, getErrorSnapshot, () => undefined);
  const isInvalid = Boolean(error);

  const [customLabelId, setCustomLabelId] = useState<string | undefined>(undefined);
  const labelId = customLabelId ?? defaultLabelId;
  const [customDescriptionId, setDescriptionId] = useState<string | undefined>(undefined);
  const descriptionId = customDescriptionId ?? defaultDescriptionId;
  const [customErrorId, setErrorId] = useState<string | undefined>(undefined);
  const errorId = customErrorId ?? defaultErrorId;
  const [hasLabel, setHasLabel] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const [required, setRequired] = useState(false);

  const contextValue: FormFieldContextValue = useMemo(
    () => ({
      name,
      id,
      labelId,
      errorId,
      descriptionId,
      error,
      isInvalid,
      hasLabel,
      setHasLabel,
      setLabelId: setCustomLabelId,
      hasDescription,
      setHasDescription,
      setDescriptionId,
      setErrorId,
      required,
      setRequired,
    }),
    [
      descriptionId,
      error,
      errorId,
      hasDescription,
      hasLabel,
      id,
      isInvalid,
      labelId,
      name,
      required,
    ],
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
