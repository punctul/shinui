import { describedBy as joinDescribedBy } from "@punctul/shared/dom";
import { type ComponentProps, type ReactNode, useId } from "react";

type AriaInvalid = ComponentProps<"input">["aria-invalid"];

interface UseFieldOptions {
  id: string | undefined;
  prefix: string;
  error: ReactNode;
  helperText: ReactNode;
  ariaInvalid: AriaInvalid;
  ariaDescribedBy: string | undefined;
}

/**
 * Shared ID, ARIA description, and validity wiring for form field primitives.
 */
export function useField({
  id: providedId,
  prefix,
  error,
  helperText,
  ariaInvalid,
  ariaDescribedBy,
}: UseFieldOptions) {
  const generatedId = useId();
  const fieldId = providedId || `shin-${prefix}-${generatedId}`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = helperText && !error ? `${fieldId}-helper` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";
  // Extra ids (e.g. a character count) come after the standard error/helper ids.
  const getDescribedBy = (...extra: Array<string | undefined>) =>
    joinDescribedBy(ariaDescribedBy, errorId, helperId, ...extra);

  return { fieldId, errorId, helperId, isInvalid, getDescribedBy };
}

export function FieldLabel({
  htmlFor,
  label,
  required,
}: {
  htmlFor: string;
  label: ReactNode;
  required: boolean | undefined;
}) {
  return (
    label && (
      <label htmlFor={htmlFor} className="shin-field-label">
        {label}
        {required && (
          <span className="shin-field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>
    )
  );
}

export function FieldError({ id, children }: { id: string | undefined; children: ReactNode }) {
  return (
    <span id={id} className="shin-field-error" role="alert">
      {children}
    </span>
  );
}

export function FieldHelper({ id, children }: { id: string | undefined; children: ReactNode }) {
  return (
    <span id={id} className="shin-field-helper">
      {children}
    </span>
  );
}
