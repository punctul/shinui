"use client";

import { useReducedMotion } from "@punctul/primitives/sensors";
import { cn } from "@punctul/shared/style";
import { useId } from "react";
import { resolveFormControlElement, useFormContext, useFormErrors } from "./FormContext";
import type { FormErrorSummaryProps } from "./types";

/**
 * Form-level error summary.
 *
 * Subscribes once to the aggregate error map (individual fields keep their own
 * subscriptions), renders an assertive alert when validation fails, and lets
 * the user jump to the offending field by clicking its message.
 */
export function FormErrorSummary({
  className,
  heading = "Please fix the following errors",
  scrollOnClick = true,
  ...props
}: FormErrorSummaryProps) {
  const { formId } = useFormContext();
  const errors = useFormErrors();
  const reducedMotion = useReducedMotion();
  const headingId = useId();
  const entries = Object.entries(errors);

  if (entries.length === 0) return null;

  const focusField = (name: string) => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const element = resolveFormControlElement(form, name, `${formId}-${name}`);
    if (!element) return;

    // Custom controls register a hidden input for FormData; focus the visible
    // trigger/interactive element in the same field instead.
    const isHiddenInput = (element as { type?: string }).type === "hidden";
    const target = isHiddenInput
      ? (element
          .closest(".shin-form-field")
          ?.querySelector<HTMLElement>(
            'button, a[href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])',
          ) ?? element)
      : element;

    target.focus();
    if (scrollOnClick) {
      target.scrollIntoView?.({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  return (
    <div
      role="alert"
      aria-labelledby={heading ? headingId : undefined}
      className={cn("shin-form-error-summary", className)}
      {...props}
    >
      {heading ? (
        <p id={headingId} className="shin-form-error-summary-title">
          {heading}
        </p>
      ) : null}
      <ul className="shin-form-error-summary-list">
        {entries.map(([name, message]) => (
          <li key={name}>
            <button
              type="button"
              className="shin-form-error-summary-link"
              onClick={() => focusField(name)}
            >
              {message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
