"use client";

import type { UseFormReturn } from "@punctul/primitives/form";
import { createContext, use, useSyncExternalStore } from "react";

export interface FormContextValue {
  formId: string;
  setFieldError: (name: string, error: string) => void;
  clearFieldError: (name: string) => void;
  formInstance?: UseFormReturn<Record<string, unknown>> | undefined;
  /** True while an async client `action` / `onSubmit` is executing. */
  pending?: boolean | undefined;
  /** Current error for a single field (no subscription). */
  getFieldError: (name: string) => string | undefined;
  /** Subscribe to a single field's error changes. */
  subscribeField: (name: string, listener: () => void) => () => void;
  /** Aggregate error snapshot (all fields). */
  getErrors: () => Record<string, string>;
  /** Subscribe to any error change. */
  subscribeErrors: (listener: () => void) => () => void;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue {
  const context = use(FormContext);
  if (!context) {
    throw new Error("ShinUI: Form subcomponents must be used within <Form>");
  }
  return context;
}

/**
 * Subscribe to the aggregate error map. Use this only where the whole map is
 * needed (e.g. a form-level error summary); individual fields subscribe
 * automatically and should not use this.
 */
export function useFormErrors(): Record<string, string> {
  const { getErrors, subscribeErrors } = useFormContext();
  return useSyncExternalStore(subscribeErrors, getErrors, () => EMPTY_ERRORS);
}

const EMPTY_ERRORS: Record<string, string> = {};

export interface FormFieldContextValue {
  name: string;
  id: string;
  labelId: string;
  errorId: string;
  descriptionId: string;
  error?: string | undefined;
  isInvalid: boolean;
  /** Whether a `<FormLabel>` is rendered so `aria-labelledby` only points at real text. */
  hasLabel: boolean;
  setHasLabel: (value: boolean) => void;
  setLabelId: (value: string | undefined) => void;
  /** Whether a `<FormDescription>` is rendered (avoids dangling `aria-describedby`). */
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
  setDescriptionId: (value: string | undefined) => void;
  setErrorId: (value: string | undefined) => void;
  /** Whether the field is marked required (propagates `aria-required`). */
  required: boolean;
  setRequired: (value: boolean) => void;
}

export const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormFieldContext(): FormFieldContextValue {
  const context = use(FormFieldContext);
  if (!context) {
    throw new Error(
      "ShinUI: <FormLabel>, <FormControl>, <FormMessage> must be used within <FormField>",
    );
  }
  return context;
}

/**
 * Resolves the focusable HTML control matching a form field name, handling
 * `RadioNodeList` groups and hidden inputs paired with custom trigger controls.
 */
export function resolveFormControlElement(
  form: HTMLFormElement,
  name: string,
  fallbackId?: string,
): HTMLElement | null {
  if (typeof form.elements?.namedItem !== "function") return null;
  const named = form.elements.namedItem(name);
  // Duck type instead of `instanceof` so `<select>` (which has `.length` AND `.focus`)
  // is treated as a single element while `RadioNodeList` resolves to item 0.
  const hasFocus = (value: unknown): value is HTMLElement =>
    value !== null &&
    typeof value === "object" &&
    typeof (value as { focus?: unknown }).focus === "function";

  const formElements = Array.from(form.elements);
  const findByDataShinName = (visibleOnly: boolean): HTMLElement | null => {
    for (const el of formElements) {
      if (el.getAttribute("data-shin-name") !== name) continue;
      const isHidden = el.tagName === "INPUT" && (el as HTMLInputElement).type === "hidden";
      if (visibleOnly) {
        if (!isHidden && !(el as { disabled?: boolean }).disabled && !el.matches?.(":disabled")) {
          if (hasFocus(el)) return el;
        }
      } else if (hasFocus(el)) {
        return el;
      }
    }
    return null;
  };

  let candidate: HTMLElement | null = hasFocus(named)
    ? named
    : named && typeof named === "object" && "length" in named
      ? (((named as ArrayLike<unknown>)[0] as HTMLElement | null) ?? null)
      : null;

  if (!candidate) {
    candidate = findByDataShinName(true) ?? findByDataShinName(false);
  }

  if (
    candidate &&
    candidate.tagName === "INPUT" &&
    (candidate as HTMLInputElement).type === "hidden"
  ) {
    const controlId = candidate.getAttribute("data-shin-control-id");
    const visible =
      (controlId ? document.getElementById(controlId) : null) ??
      findByDataShinName(true) ??
      (fallbackId ? document.getElementById(fallbackId) : null) ??
      candidate
        .closest(".shin-form-control")
        ?.querySelector<HTMLElement>(
          'button:not(:disabled), [tabindex="0"], input:not([type="hidden"]):not(:disabled)',
        ) ??
      (candidate.parentElement && candidate.parentElement !== form
        ? candidate.parentElement.querySelector<HTMLElement>(
            'button:not(:disabled), [tabindex="0"]',
          )
        : null);
    if (hasFocus(visible)) return visible;
  }

  if (hasFocus(candidate)) return candidate;
  if (fallbackId) {
    const byId = document.getElementById(fallbackId);
    if (hasFocus(byId)) return byId;
  }
  return null;
}
