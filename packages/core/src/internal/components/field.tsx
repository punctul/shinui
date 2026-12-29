import { describedBy as joinDescribedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type ComponentProps, type ReactNode, useId } from "react";
import { CloseIcon } from "./icons";

type AriaInvalid = ComponentProps<"input">["aria-invalid"];

interface UseFieldOptions {
  id: string | undefined;
  prefix: string;
  error: ReactNode;
  description: ReactNode;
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
  description,
  ariaInvalid,
  ariaDescribedBy,
}: UseFieldOptions) {
  const generatedId = useId();
  const fieldId = providedId || `shin-${prefix}-${generatedId}`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = description && !error ? `${fieldId}-helper` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";
  // Extra ids (e.g. a character count) come after the standard error/helper ids.
  const getDescribedBy = (...extra: Array<string | undefined>) =>
    joinDescribedBy(ariaDescribedBy, errorId, helperId, ...extra);

  return { fieldId, errorId, helperId, isInvalid, getDescribedBy };
}

interface FieldLabelProps {
  /** Id of the labelled control; omit it to render a `span` for `aria-labelledby` targets. */
  htmlFor?: string | undefined;
  id?: string | undefined;
  label: ReactNode;
  required: boolean | undefined;
}

export function FieldLabel({ htmlFor, id, label, required }: FieldLabelProps) {
  if (!label) return null;
  const content = (
    <>
      {label}
      {required && (
        <span className="shin-field-required" aria-hidden="true">
          *
        </span>
      )}
    </>
  );
  return htmlFor ? (
    <label id={id} htmlFor={htmlFor} className="shin-field-label">
      {content}
    </label>
  ) : (
    <span id={id} className="shin-field-label">
      {content}
    </span>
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

interface FieldShellProps extends FieldLabelProps {
  className: string;
  isInvalid: boolean;
  error: ReactNode;
  errorId: string | undefined;
  description: ReactNode;
  helperId: string | undefined;
  children: ReactNode;
}

/**
 * Field scaffold for composite controls: label, control, then the error or the description.
 */
export function FieldShell({
  className,
  isInvalid,
  error,
  errorId,
  description,
  helperId,
  children,
  ...labelProps
}: FieldShellProps) {
  return (
    <div className={cn("shin-field", className)} data-invalid={isInvalid ? "true" : undefined}>
      <FieldLabel {...labelProps} />
      {children}
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : description ? (
        <FieldHelper id={helperId}>{description}</FieldHelper>
      ) : null}
    </div>
  );
}

interface FieldClearButtonProps {
  className: string;
  label: string;
  onClear: () => void;
}

/** Clear control rendered next to a trigger, never nested inside its `<button>`. */
export function FieldClearButton({ className, label, onClear }: FieldClearButtonProps) {
  return (
    <button
      type="button"
      className={cn("shin-field-clear", className, "shin-touch-target")}
      aria-label={label}
      title={label}
      onClick={onClear}
    >
      <CloseIcon width={10} height={10} strokeWidth={2.5} />
    </button>
  );
}
