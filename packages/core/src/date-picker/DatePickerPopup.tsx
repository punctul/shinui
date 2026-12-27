"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { describedBy, getFocusableElements } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import {
  type AriaAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { FieldError, FieldHelper, useField } from "../utils/field";
import { CloseIcon } from "../utils/icons";
import { Portal } from "../utils/Portal";
import type { TriggerRender } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import { useInheritedDensity } from "../utils/use-inherited-density";
import type { DatePickerTriggerRenderProps } from "./types";

interface DatePickerPopupOptions {
  open?: boolean | undefined;
  isControlled?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: DatePickerPlacement | undefined;
  strategy?: DatePickerStrategy | undefined;
  ignoreRefs?: Array<RefObject<HTMLElement | null>> | undefined;
  anchorRef?: RefObject<HTMLElement | null> | undefined;
}

type DatePickerPlacement = NonNullable<Parameters<typeof useFloatingOverlay>[0]["placement"]>;
type DatePickerStrategy = NonNullable<Parameters<typeof useFloatingOverlay>[0]["strategy"]>;

/**
 * Moves focus into the portalled calendar when the popup opens, so keyboard
 * users land in the grid instead of having to Tab through the whole page.
 */
export function useCalendarAutoFocus(open: boolean, contentId: string): void {
  useEffect(() => {
    if (!open) return;
    const node = document.getElementById(contentId);
    const target =
      node?.querySelector<HTMLElement>('[tabindex="0"]') ??
      node?.querySelector<HTMLElement>("button");
    target?.focus({ preventScroll: true });
  }, [open, contentId]);
}

/**
 * Shared popup shell for the date picker variants: open state, light dismiss
 * with Escape focus restore, and anchored floating positioning.
 */
export function useDatePickerPopup({
  open: controlledOpen,
  isControlled,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  strategy = "absolute",
  ignoreRefs,
  anchorRef,
}: DatePickerPopupOptions) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    isControlled,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const triggerRef = useRef<HTMLButtonElement | HTMLInputElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const contentId = `shin-date-picker-${useId()}-content`;

  const { present, surfaceRef, state } = useFloatingOverlay<HTMLDivElement>({
    open,
    onOpenChange: setOpen,
    referenceRef: anchorRef ?? triggerRef,
    contentRef,
    ignoreRefs: [triggerRef, ...(ignoreRefs ?? [])],
    restoreFocusOnEscape: triggerRef,
    focusOut: true,
    placement,
    strategy,
    offset: 6,
  });

  return {
    open,
    setOpen,
    triggerRef,
    contentRef,
    contentId,
    present,
    surfaceRef,
    state,
  };
}

interface DatePickerTriggerProps {
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  variant: ShinFieldVariant;
  isDisabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  triggerRef: RefObject<HTMLButtonElement | HTMLInputElement | null>;
  content: ReactNode;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  contentId: string;
  triggerId?: string | undefined;
  required?: boolean | undefined;
  ariaInvalid?: AriaAttributes["aria-invalid"] | undefined;
  ariaDescribedBy?: string | undefined;
  ariaRequired?: AriaAttributes["aria-required"] | undefined;
  ariaErrormessage?: string | undefined;
}

/**
 * Internal date picker trigger — default `<button>` or the consumer-provided
 * `render` element/function.
 */
function DatePickerTrigger({
  render,
  variant,
  isDisabled,
  isOpen,
  onToggle,
  triggerRef,
  content,
  ariaLabel,
  ariaLabelledBy,
  contentId,
  triggerId,
  required,
  ariaInvalid,
  ariaDescribedBy,
  ariaRequired,
  ariaErrormessage,
}: DatePickerTriggerProps) {
  const isInvalid = Boolean(ariaInvalid && ariaInvalid !== "false");
  const setTriggerNode = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
    },
    [triggerRef],
  );
  const triggerProps: DatePickerTriggerRenderProps = {
    ref: setTriggerNode,
    id: triggerId,
    type: "button",
    "aria-haspopup": "dialog",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? contentId : undefined,
    "aria-invalid": isInvalid ? ariaInvalid : undefined,
    "aria-describedby": ariaDescribedBy,
    "aria-required": ariaRequired ?? (required ? "true" : undefined),
    "aria-errormessage": ariaErrormessage,
    disabled: isDisabled || undefined,
    "data-state": isOpen ? "open" : "closed",
    "data-variant": variant,
    "data-invalid": isInvalid ? "true" : undefined,
    onClick: onToggle,
    onKeyDown: (event) => {
      if (!isDisabled && !isOpen && (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp)) {
        event.preventDefault();
        onToggle();
      }
    },
    children: content,
  };

  return renderTrigger(render, triggerProps, content, "button", {
    className: "shin-date-picker-trigger shin-control",
  });
}

function DatePickerCalendarIcon() {
  return (
    <svg
      className="shin-date-picker-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

export function DatePickerTriggerContent({
  displayText,
  placeholder,
  icon = "calendar",
}: {
  displayText: string;
  placeholder: string;
  icon?: "calendar" | "clock";
}) {
  return (
    <>
      {icon === "clock" ? (
        <svg
          className="shin-date-picker-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ) : (
        <DatePickerCalendarIcon />
      )}
      <span className="shin-date-picker-text">
        {displayText || <span className="shin-date-picker-placeholder">{placeholder}</span>}
      </span>
    </>
  );
}

interface DatePickerEditableControlProps {
  inputRef: RefObject<HTMLButtonElement | HTMLInputElement | null>;
  controlRef?: RefObject<HTMLDivElement | null> | undefined;
  id: string;
  value: string;
  placeholder: string;
  variant: ShinFieldVariant;
  isDisabled: boolean;
  isOpen: boolean;
  isInvalid: boolean;
  openCalendarLabel: string;
  contentId: string;
  required?: boolean | undefined;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaInvalid?: AriaAttributes["aria-invalid"] | undefined;
  ariaDescribedBy?: string | undefined;
  ariaRequired?: AriaAttributes["aria-required"] | undefined;
  ariaErrormessage?: string | undefined;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
  onToggle: () => void;
  showClear: boolean;
  clearLabel: string;
  onClear: () => void;
}

/**
 * Editable single-date control: a text input with a decorative calendar icon,
 * a separate calendar toggle button, and the inline clear button.
 */
function DatePickerEditableControl({
  inputRef,
  controlRef,
  id,
  value,
  placeholder,
  variant,
  isDisabled,
  isOpen,
  isInvalid,
  openCalendarLabel,
  contentId,
  required,
  ariaLabel,
  ariaLabelledBy,
  ariaInvalid,
  ariaDescribedBy,
  ariaRequired,
  ariaErrormessage,
  onChange,
  onKeyDown,
  onBlur,
  onToggle,
  showClear,
  clearLabel,
  onClear,
}: DatePickerEditableControlProps) {
  const setInputNode = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
    },
    [inputRef],
  );

  return (
    <div
      ref={controlRef}
      className="shin-date-picker-input-control shin-control"
      data-variant={variant}
      data-invalid={isInvalid ? "true" : undefined}
      data-disabled={isDisabled ? "true" : undefined}
    >
      <DatePickerCalendarIcon />
      <input
        ref={setInputNode}
        id={id}
        type="text"
        className="shin-date-picker-input"
        value={value}
        placeholder={placeholder}
        disabled={isDisabled || undefined}
        required={required || undefined}
        autoComplete="off"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={isInvalid ? (ariaInvalid ?? "true") : undefined}
        aria-required={ariaRequired ?? (required ? "true" : undefined)}
        aria-errormessage={ariaErrormessage}
        aria-haspopup="dialog"
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      />
      <button
        type="button"
        className="shin-date-picker-calendar-toggle shin-touch-target"
        aria-label={openCalendarLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? contentId : undefined}
        data-state={isOpen ? "open" : "closed"}
        disabled={isDisabled || undefined}
        onClick={onToggle}
      >
        <DatePickerCalendarIcon />
      </button>
      {showClear && <DatePickerClearButton label={clearLabel} onClear={onClear} />}
    </div>
  );
}

/**
 * Shared clear-selection button rendered as a sibling of the trigger button so
 * interactive controls are never nested.
 */
function DatePickerClearButton({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="shin-date-picker-clear shin-touch-target"
      onClick={onClear}
    >
      <CloseIcon width={10} height={10} strokeWidth={2.5} />
    </button>
  );
}

interface DatePickerFieldShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "onToggle"> {
  ref?: Ref<HTMLDivElement | null> | undefined;
  density: ShinDensity | undefined;
  variant?: ShinFieldVariant | undefined;
  wrapperClassName?: string | undefined;
  isInvalid: boolean;
  showClear: boolean;
  clearLabel: string;
  onClear: () => void;
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  triggerId?: string | undefined;
  required?: boolean | undefined;
  label?: ReactNode | undefined;
  description?: ReactNode | undefined;
  error?: ReactNode | undefined;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaInvalid?: AriaAttributes["aria-invalid"] | undefined;
  ariaDescribedBy?: string | undefined;
  ariaRequired?: AriaAttributes["aria-required"] | undefined;
  ariaErrormessage?: string | undefined;
  isDisabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  triggerRef: RefObject<HTMLButtonElement | HTMLInputElement | null>;
  contentId: string;
  triggerContent: ReactNode;
  editable?:
    | {
        value: string;
        placeholder: string;
        openCalendarLabel: string;
        onChange: (value: string) => void;
        onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
        onBlur: (event: FocusEvent<HTMLInputElement>) => void;
        controlRef?: RefObject<HTMLDivElement | null> | undefined;
      }
    | undefined;
  hiddenInputs?: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null> | undefined;
  present: boolean;
  surfaceRef: (node: HTMLDivElement | null) => void;
  state: "open" | "closed";
  dialogLabel: string;
  contentClassName?: string | undefined;
}

/**
 * Shared chrome for `DatePicker` (single/range) and `DateTimePicker`:
 * outer field wrapper, trigger, optional clear button, hidden form inputs, and
 * portalled floating calendar dialog.
 */
export function DatePickerFieldShell({
  density,
  variant = "default",
  className,
  wrapperClassName,
  isInvalid: ariaIsInvalid,
  showClear,
  clearLabel,
  onClear,
  render,
  triggerId,
  required,
  label,
  description,
  error,
  ariaLabel,
  ariaLabelledBy,
  ariaInvalid,
  ariaDescribedBy,
  ariaRequired,
  ariaErrormessage,
  isDisabled,
  isOpen,
  onToggle,
  triggerRef,
  contentId,
  triggerContent,
  editable,
  hiddenInputs,
  rootRef,
  ref: forwardedRef,
  present,
  surfaceRef,
  state,
  dialogLabel,
  contentClassName,
  children,
  ...restProps
}: DatePickerFieldShellProps) {
  const {
    fieldId,
    errorId,
    helperId,
    isInvalid: fieldInvalid,
    getDescribedBy,
  } = useField({
    id: triggerId,
    prefix: "date-picker",
    error,
    helperText: description,
    ariaInvalid: ariaInvalid ?? (ariaIsInvalid ? "true" : undefined),
    ariaDescribedBy,
  });
  const labelId = label ? `${fieldId}-label` : undefined;
  const resolvedAriaLabelledBy = describedBy(ariaLabelledBy, labelId);
  const resolvedAriaDescribedBy = getDescribedBy();
  const hasField = Boolean(label || error || description);
  const resolvedDensity = useInheritedDensity(density, rootRef ?? triggerRef, isOpen);
  const mergedRootRef = useMergedRefs<HTMLDivElement>(rootRef, forwardedRef);

  const root = (
    <div
      ref={mergedRootRef}
      className={cn("shin-date-picker", wrapperClassName, className)}
      data-density={density}
      data-editable={editable ? "true" : undefined}
      data-has-clear={showClear ? "true" : undefined}
      data-invalid={fieldInvalid ? "true" : undefined}
      {...restProps}
    >
      {editable ? (
        <DatePickerEditableControl
          inputRef={triggerRef}
          controlRef={editable.controlRef}
          id={fieldId}
          value={editable.value}
          placeholder={editable.placeholder}
          variant={variant}
          isDisabled={isDisabled}
          isOpen={isOpen}
          isInvalid={fieldInvalid}
          openCalendarLabel={editable.openCalendarLabel}
          contentId={contentId}
          required={required}
          ariaLabel={ariaLabel}
          ariaLabelledBy={resolvedAriaLabelledBy}
          ariaInvalid={fieldInvalid ? "true" : ariaInvalid}
          ariaDescribedBy={resolvedAriaDescribedBy}
          ariaRequired={ariaRequired}
          ariaErrormessage={ariaErrormessage}
          onChange={editable.onChange}
          onKeyDown={editable.onKeyDown}
          onBlur={editable.onBlur}
          onToggle={onToggle}
          showClear={showClear}
          clearLabel={clearLabel}
          onClear={onClear}
        />
      ) : (
        <>
          <DatePickerTrigger
            render={render}
            variant={variant}
            triggerId={fieldId}
            required={required}
            ariaLabel={ariaLabel}
            ariaLabelledBy={resolvedAriaLabelledBy}
            ariaInvalid={fieldInvalid ? "true" : ariaInvalid}
            ariaDescribedBy={resolvedAriaDescribedBy}
            ariaRequired={ariaRequired}
            ariaErrormessage={ariaErrormessage}
            isDisabled={isDisabled}
            isOpen={isOpen}
            contentId={contentId}
            onToggle={onToggle}
            triggerRef={triggerRef}
            content={triggerContent}
          />

          {showClear && <DatePickerClearButton label={clearLabel} onClear={onClear} />}
        </>
      )}

      {hiddenInputs}

      {present && (
        <Portal>
          <div
            id={contentId}
            ref={surfaceRef}
            className={cn(
              "shin-date-picker-content",
              contentClassName,
              "shin-floating-panel",
              "shin-floating-surface",
            )}
            role="dialog"
            aria-label={dialogLabel}
            data-density={resolvedDensity}
            data-state={state}
            inert={!isOpen || undefined}
            onKeyDown={(event) => {
              if (event.key !== KEYS.Tab) return;
              const focusables = getFocusableElements(event.currentTarget);
              if (focusables.length === 0) return;
              const first = focusables[0]!;
              const last = focusables[focusables.length - 1]!;
              const active = document.activeElement;
              if (event.shiftKey) {
                if (active === first || active === event.currentTarget) {
                  event.preventDefault();
                  last.focus();
                }
              } else if (active === last) {
                event.preventDefault();
                first.focus();
              }
            }}
          >
            {children}
          </div>
        </Portal>
      )}
    </div>
  );

  if (!hasField) return root;

  return (
    <div className="shin-date-picker-field" data-invalid={fieldInvalid ? "true" : undefined}>
      {label && (
        <label id={labelId} htmlFor={fieldId} className="shin-field-label">
          {label}
          {required && (
            <span className="shin-field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {root}
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : description ? (
        <FieldHelper id={helperId}>{description}</FieldHelper>
      ) : null}
    </div>
  );
}
