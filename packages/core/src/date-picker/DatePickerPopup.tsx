"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import type { ShinFieldVariant } from "@punctul/tokens";
import {
  type AriaAttributes,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { Portal } from "../utils/Portal";
import type { TriggerRender } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import type { DatePickerTriggerRenderProps } from "./types";

export interface DatePickerPopupOptions {
  open?: boolean | undefined;
  isControlled?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: DatePickerPlacement | undefined;
  strategy?: DatePickerStrategy | undefined;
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
}: DatePickerPopupOptions) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    isControlled,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const contentId = `shin-date-picker-${useId()}-content`;

  const { present, surfaceRef, state } = useFloatingOverlay<HTMLDivElement>({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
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

export interface DatePickerTriggerProps {
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  variant: ShinFieldVariant;
  isDisabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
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
export function DatePickerTrigger({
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
    children: content,
  };

  return renderTrigger(render, triggerProps, content, "button", {
    className: "shin-date-picker-trigger shin-control",
  });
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
      )}
      <span className="shin-date-picker-text">
        {displayText || <span className="shin-date-picker-placeholder">{placeholder}</span>}
      </span>
    </>
  );
}

/**
 * Shared clear-selection button rendered as a sibling of the trigger button so
 * interactive controls are never nested.
 */
export function DatePickerClearButton({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="shin-date-picker-clear shin-touch-target"
      onClick={onClear}
    >
      <svg
        width="10"
        height="10"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </button>
  );
}

export interface DatePickerFieldShellProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onToggle"> {
  density: string;
  variant?: ShinFieldVariant | undefined;
  wrapperClassName?: string | undefined;
  isInvalid: boolean;
  showClear: boolean;
  clearLabel: string;
  onClear: () => void;
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  triggerId?: string | undefined;
  required?: boolean | undefined;
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaInvalid?: AriaAttributes["aria-invalid"] | undefined;
  ariaDescribedBy?: string | undefined;
  ariaRequired?: AriaAttributes["aria-required"] | undefined;
  ariaErrormessage?: string | undefined;
  isDisabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentId: string;
  triggerContent: ReactNode;
  hiddenInputs?: ReactNode;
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
  isInvalid,
  showClear,
  clearLabel,
  onClear,
  render,
  triggerId,
  required,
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
  hiddenInputs,
  present,
  surfaceRef,
  state,
  dialogLabel,
  contentClassName,
  children,
  ...restProps
}: DatePickerFieldShellProps) {
  return (
    <div
      className={cn("shin-date-picker", wrapperClassName, className)}
      data-density={density}
      data-has-clear={showClear ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...restProps}
    >
      <DatePickerTrigger
        render={render}
        variant={variant}
        triggerId={triggerId}
        required={required}
        ariaLabel={ariaLabel}
        ariaLabelledBy={ariaLabelledBy}
        ariaInvalid={ariaInvalid}
        ariaDescribedBy={ariaDescribedBy}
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
            data-state={state}
            inert={!isOpen || undefined}
          >
            {children}
          </div>
        </Portal>
      )}
    </div>
  );
}
