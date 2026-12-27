import type { ConstraintValidationMessages } from "./types";

export const DEFAULT_CONSTRAINT_MESSAGES: Required<ConstraintValidationMessages> = {
  valueMissing: "This field is required",
  typeMismatch: "Please enter a valid format",
  patternMismatch: "Please match the requested format",
  tooShort: "Value is too short",
  tooLong: "Value is too long",
  rangeUnderflow: "Value is too low",
  rangeOverflow: "Value is too high",
  stepMismatch: "Please enter a valid step value",
  badInput: "Please enter a valid value",
  customError: "Invalid value",
};

/**
 * Extracts a human-readable validation error message from an element's HTML5 ValidityState.
 */
export function getConstraintErrorMessage(
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  customMessages?: ConstraintValidationMessages,
): string {
  const validity = element.validity;
  if (validity.valid) return "";
  const messages = { ...DEFAULT_CONSTRAINT_MESSAGES, ...customMessages };

  if (validity.customError && element.validationMessage) {
    return element.validationMessage;
  }
  if (validity.valueMissing) {
    return messages.valueMissing;
  }
  if (validity.typeMismatch) {
    if ("type" in element && element.type === "email") {
      return customMessages?.typeMismatch ?? "Please enter a valid email address";
    }
    if ("type" in element && element.type === "url") {
      return customMessages?.typeMismatch ?? "Please enter a valid URL";
    }
    return messages.typeMismatch;
  }
  if (validity.patternMismatch) {
    return messages.patternMismatch;
  }
  if (validity.tooShort) {
    const minLength = "minLength" in element ? element.minLength : undefined;
    if (minLength !== undefined && minLength > 0 && !customMessages?.tooShort) {
      return `Must be at least ${minLength} characters`;
    }
    return messages.tooShort;
  }
  if (validity.tooLong) {
    const maxLength = "maxLength" in element ? element.maxLength : undefined;
    if (maxLength !== undefined && maxLength > 0 && !customMessages?.tooLong) {
      return `Must be at most ${maxLength} characters`;
    }
    return messages.tooLong;
  }
  if (validity.rangeUnderflow) {
    const min = "min" in element ? element.min : undefined;
    if (min !== undefined && min !== "" && !customMessages?.rangeUnderflow) {
      return `Value must be greater than or equal to ${min}`;
    }
    return messages.rangeUnderflow;
  }
  if (validity.rangeOverflow) {
    const max = "max" in element ? element.max : undefined;
    if (max !== undefined && max !== "" && !customMessages?.rangeOverflow) {
      return `Value must be less than or equal to ${max}`;
    }
    return messages.rangeOverflow;
  }
  if (validity.stepMismatch) {
    return messages.stepMismatch;
  }
  if (validity.badInput) {
    return messages.badInput;
  }

  // Fallback to browser's native localized message if no specific match
  return element.validationMessage || messages.customError;
}

/**
 * Finds the first invalid form control element in a form.
 */
export function findFirstInvalidElement(
  form: HTMLFormElement,
): (HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) | null {
  const elements = Array.from(form.elements) as (
    | HTMLInputElement
    | HTMLTextAreaElement
    | HTMLSelectElement
  )[];

  for (const el of elements) {
    if ("checkValidity" in el && !el.checkValidity()) {
      return el;
    }
  }

  return null;
}
