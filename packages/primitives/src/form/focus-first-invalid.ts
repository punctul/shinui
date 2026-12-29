import { prefersReducedMotion } from "../motion/prefers-reduced-motion";
import { isDisabledControl } from "./read-form-values";

interface FocusableField {
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
}

/** Honors the user's reduced-motion preference when auto-scrolling to errors. */
function errorScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

function focusAndReveal(element: HTMLElement): void {
  if (typeof element.focus !== "function") return;
  element.focus();
  if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView({ behavior: errorScrollBehavior(), block: "center" });
  }
}

function resolveHiddenControlTarget(
  hidden: Element,
  form: HTMLFormElement,
  elements: readonly Element[],
): HTMLElement | null {
  const controlId = hidden.getAttribute("data-shin-control-id");
  const byControlId = controlId ? hidden.ownerDocument.getElementById(controlId) : null;
  if (byControlId) return byControlId;

  const name = hidden.getAttribute("name") || hidden.getAttribute("data-shin-name");
  if (name) {
    for (const el of elements) {
      if (isDisabledControl(el)) continue;
      if (el.getAttribute("data-shin-name") !== name) continue;
      const isHidden = el.tagName === "INPUT" && (el as HTMLInputElement).type === "hidden";
      if (!isHidden) return el as HTMLElement;
    }
  }

  const fromFormControl = hidden
    .closest?.(".shin-form-control")
    ?.querySelector<HTMLElement>(
      'button:not(:disabled), [tabindex="0"], input:not([type="hidden"]):not(:disabled)',
    );
  if (fromFormControl) return fromFormControl;

  if (hidden.parentElement && hidden.parentElement !== form) {
    return hidden.parentElement.querySelector<HTMLElement>('button:not(:disabled), [tabindex="0"]');
  }

  return null;
}

function findFirstInvalidFocusable(form: HTMLFormElement): HTMLElement | null {
  const elements = Array.from(form.elements);
  for (const el of elements) {
    if (isDisabledControl(el)) continue;
    if (el.getAttribute("data-shin-required") !== null && (el as HTMLInputElement).value === "") {
      const target = resolveHiddenControlTarget(el, form, elements);
      if (target) return target;
      continue;
    }
    if ("checkValidity" in el && !(el as HTMLInputElement).checkValidity()) {
      return el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    }
  }
  return null;
}

/**
 * Focuses and scrolls to the first invalid field, preferring the schema-reported
 * name and falling back to the first invalid element in the form (including
 * hidden `data-shin-required` pickers).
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
  const firstInvalid = findFirstInvalidFocusable(form);
  if (firstInvalid) focusAndReveal(firstInvalid);
}
