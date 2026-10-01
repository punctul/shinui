import { findFirstInvalidElement } from "./constraint-validation";

interface FocusableField {
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
}

/** Honors the user's reduced-motion preference when auto-scrolling to errors. */
function errorScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "smooth";
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function focusAndReveal(element: HTMLElement): void {
  if (typeof element.focus !== "function") return;
  element.focus();
  if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView({ behavior: errorScrollBehavior(), block: "center" });
  }
}

/**
 * Focuses and scrolls to the first invalid field, preferring the schema-reported
 * name and falling back to the first natively invalid element in the form.
 */
export function focusFirstInvalidField(
  firstInvalidName: string | undefined,
  getField: (name: string) => FocusableField | undefined,
  form: HTMLFormElement | null,
): void {
  const field = firstInvalidName ? getField(firstInvalidName) : undefined;
  if (field?.element) {
    focusAndReveal(field.element);
    return;
  }
  if (!form) return;
  const firstInvalid = findFirstInvalidElement(form);
  if (firstInvalid) focusAndReveal(firstInvalid);
}
