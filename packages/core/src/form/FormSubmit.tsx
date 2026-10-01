"use client";

import { cn } from "@punctul/shared/style";
import { type MouseEvent, use } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "../button";
import { FormContext } from "./FormContext";
import type { FormSubmitProps } from "./types";

/**
 * Progressively enhanced submit button.
 * Automatically synchronizes with React 19 `useFormStatus` to display a loading spinner
 * and prevent duplicate submissions when the server action is pending.
 */
export function FormSubmit({
  className,
  disabled,
  children,
  loadingIndicator,
  variant = "solid",
  density: densityProp,
  onClick,
  ...props
}: FormSubmitProps) {
  const { pending: nativePending } = useFormStatus();
  const formContext = use(FormContext);
  const pending = nativePending || Boolean(formContext?.pending);
  const density = densityProp ?? formContext?.density ?? "default";
  const isDisabled = disabled || pending;

  return (
    <Button
      type="submit"
      variant={variant}
      density={density}
      disabled={isDisabled}
      aria-disabled={isDisabled ? "true" : undefined}
      aria-busy={pending ? true : undefined}
      data-pending={pending ? "true" : undefined}
      className={cn("shin-form-submit", className)}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      {pending && (loadingIndicator || <span className="shin-form-spinner" aria-hidden="true" />)}
      {children}
    </Button>
  );
}
