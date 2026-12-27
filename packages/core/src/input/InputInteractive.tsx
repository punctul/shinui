"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { type ChangeEvent, type ReactNode, useRef, useState } from "react";
import { Button } from "../button";
import { CloseIcon } from "../utils/icons";
import { Input, type InputProps } from "./Input";

export interface InputInteractiveProps extends InputProps {
  /** Show a clear button when the field has a value and is editable (default: false). */
  clearable?: boolean;
  /** Accessible label for the clear button (default: "Clear input"). */
  clearLabel?: string;
  /**
   * Called when the clear button is activated. In uncontrolled mode the value
   * resets to ""; in controlled mode update your `value` here because
   * InputInteractive never fakes a controlled change.
   */
  onClear?: () => void;
  /** Show a reveal toggle when `type="password"` (default: false). */
  revealPassword?: boolean;
  /** Accessible label while the password is hidden (default: "Show password"). */
  showPasswordLabel?: string;
  /** Accessible label while the password is visible (default: "Hide password"). */
  hidePasswordLabel?: string;
}

function toInputString(
  value: InputProps["value"] | InputProps["defaultValue"],
): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "string" ? value : String(value);
}

function EyeIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

/**
 * ShinUI Interactive Input (Client Component).
 * Enhances Input with an optional clear button and password reveal toggle.
 */
export function InputInteractive({
  clearable = false,
  clearLabel = "Clear input",
  onClear,
  revealPassword = false,
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  value,
  defaultValue,
  onChange,
  type,
  disabled,
  readOnly,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  ref,
  ...props
}: InputInteractiveProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs<HTMLInputElement>(ref, inputRef);

  const controlledValue = toInputString(value);
  const initialValue = toInputString(defaultValue) ?? "";
  const isControlled = controlledValue !== undefined;

  const [currentValue, setCurrentValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue: initialValue,
  });

  const [revealed, setRevealed] = useState(false);

  useFormReset(
    inputRef,
    () => {
      if (isControlled) return;
      setCurrentValue(initialValue);
    },
    !isControlled,
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(event.target.value);
    onChange?.(event);
  };

  const showClear = clearable && !disabled && !readOnly && currentValue !== "";
  const showReveal = revealPassword && type === "password" && !disabled;
  const hasActions = showClear || showReveal;

  const handleClear = () => {
    if (!isControlled) {
      setCurrentValue("");
    }
    onClear?.();
    inputRef.current?.focus();
  };

  const actions: ReactNode = hasActions ? (
    <>
      {showClear && (
        <Button
          type="button"
          variant="ghost"
          iconOnly
          density="ultra"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={handleClear}
        >
          <CloseIcon width="1em" height="1em" strokeWidth={2.5} />
        </Button>
      )}
      {showReveal && (
        <Button
          type="button"
          variant="ghost"
          iconOnly
          density="ultra"
          aria-label={revealed ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={revealed}
          title={revealed ? hidePasswordLabel : showPasswordLabel}
          onClick={() => setRevealed((previous) => !previous)}
        >
          {revealed ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      )}
    </>
  ) : null;

  const callerEndSlot = endSlot ?? rightSlot;
  const trailingSlot = hasActions ? (
    <>
      {callerEndSlot}
      <span className="shin-input-actions">{actions}</span>
    </>
  ) : (
    callerEndSlot
  );

  return (
    <Input
      {...props}
      ref={mergedRef}
      type={revealed && showReveal ? "text" : type}
      value={currentValue ?? ""}
      onChange={handleChange}
      disabled={disabled}
      readOnly={readOnly}
      startSlot={startSlot ?? leftSlot}
      endSlot={trailingSlot}
    />
  );
}
