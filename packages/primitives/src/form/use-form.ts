import { type RefObject, type SubmitEvent, useCallback, useRef, useState } from "react";
import { collectFormErrors, validateFieldConstraints } from "./collect-form-errors";
import { focusFirstInvalidField } from "./focus-first-invalid";
import { useFormErrors } from "./form-errors-state";
import { type RegisteredField, useFormRegister } from "./form-register";
import { readFormValues } from "./read-form-values";
import { validateWithSchema } from "./standard-schema";
import type { UseFormOptions, UseFormReturn } from "./types";

type FormElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Writes a DOM property through the native prototype setter. React patches the
 * instance property and tracks it; writing through the instance makes React
 * think nothing changed, so its `onChange` never runs for a controlled field.
 */
const PROGRAMMATIC_RESET = Symbol.for("shinui.form.programmaticReset");

function setNativeProperty(
  element: FormElement,
  key: "value" | "checked",
  value: string | boolean,
) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), key);
  if (descriptor?.set) {
    descriptor.set.call(element, value);
    return;
  }
  if (key === "checked") {
    (element as HTMLInputElement).checked = Boolean(value);
  } else {
    (element as HTMLInputElement).value = String(value);
  }
}

/** All radios/checkboxes that share a field name (inside the form when possible). */
function choiceElements(
  element: FormElement,
  name: string,
  type: "radio" | "checkbox",
): HTMLInputElement[] {
  const nodes = element.form
    ? Array.from(element.form.elements)
    : Array.from(element.ownerDocument.getElementsByName(name));
  return nodes.filter(
    (node): node is HTMLInputElement =>
      "type" in node &&
      (node as HTMLInputElement).type === type &&
      (node as HTMLInputElement).name === name,
  );
}

function findChoiceElement(
  element: FormElement,
  name: string,
  type: "radio" | "checkbox",
  value: string,
): HTMLInputElement | undefined {
  return choiceElements(element, name, type).find((choice) => choice.value === value);
}

/**
 * Sync a checkbox/radio choice through React's real trigger: React runs
 * `onChange` for these inputs only from `click`, comparing `checked` against
 * its value tracker. Setting the native checked state and suppressing the
 * browser's pre-click toggle lets the listener observe the intended value.
 */
function syncChoice(element: HTMLInputElement, checked: boolean) {
  setNativeProperty(element, "checked", checked);
  const onClick = (event: Event) => {
    event.preventDefault();
    setNativeProperty(element, "checked", checked);
  };
  element.addEventListener("click", onClick);
  try {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  } finally {
    element.removeEventListener("click", onClick);
  }
}

/**
 * React mirrors a controlled input's `value`/`checked` prop into its
 * `defaultValue`/`defaultChecked` defaults, so a native `form.reset()` keeps
 * the old controlled value instead of restoring the HTML default.
 */
function isReactControlled(element: FormElement): boolean {
  const propsKey = Object.getOwnPropertyNames(element).find((key) =>
    key.startsWith("__reactProps$"),
  );
  if (!propsKey) return false;
  const props = (element as unknown as Record<string, unknown>)[propsKey] as
    | { value?: unknown; checked?: unknown }
    | undefined;
  if ("type" in element && (element.type === "checkbox" || element.type === "radio")) {
    return props?.checked !== undefined;
  }
  return props?.value !== undefined;
}

/** Reset target for a controlled field that has no declared `defaultValues`. */
function emptyFieldValue(field: RegisteredField): unknown {
  const element = field.element;
  if (!element) return undefined;
  if ("type" in element && element.type === "radio") return "";
  if ("type" in element && element.type === "checkbox") {
    return choiceElements(element, field.name, "checkbox").length > 1 ? [] : false;
  }
  if (element.tagName === "SELECT" && (element as HTMLSelectElement).multiple) return [];
  return "";
}

/** Current DOM value for a registered field (after native `form.reset()`). */
function readFieldDomValue(field: RegisteredField): unknown {
  const element = field.element;
  if (!element) return undefined;
  if ("type" in element && element.type === "radio") {
    return (
      choiceElements(element, field.name, "radio").find((choice) => choice.checked)?.value ?? ""
    );
  }
  if ("type" in element && element.type === "checkbox") {
    const choices = choiceElements(element, field.name, "checkbox");
    if (choices.length > 1) {
      return choices.filter((choice) => choice.checked).map((choice) => choice.value);
    }
    return (element as HTMLInputElement).checked;
  }
  if (element.tagName === "SELECT" && (element as HTMLSelectElement).multiple) {
    return Array.from((element as HTMLSelectElement).selectedOptions).map((option) => option.value);
  }
  return element.value;
}

/** Structural equality for submit snapshots: arrays element-wise, objects by reference. */
function sameFormValues(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  for (const key of keys) {
    if (!Object.hasOwn(b, key)) return false;
    const aValue = a[key];
    const bValue = b[key];
    if (Array.isArray(aValue) || Array.isArray(bValue)) {
      if (!Array.isArray(aValue) || !Array.isArray(bValue) || aValue.length !== bValue.length) {
        return false;
      }
      if (!aValue.every((item, index) => Object.is(item, bValue[index]))) return false;
    } else if (!Object.is(aValue, bValue)) {
      return false;
    }
  }
  return true;
}

const MAX_SUBMIT_VALIDATION_ATTEMPTS = 3;

// Re-exported so the ejection registry ships the shared validation/store modules
// with the `use-form` hook item (consumers import them from the same subpath).
export {
  type CollectConstraintErrorsOptions,
  type CollectFormErrorsOptions,
  type CollectFormErrorsResult,
  collectConstraintErrors,
  collectFormErrors,
  type ValidatableField,
} from "./collect-form-errors";
export {
  createFormErrorStore,
  type FormErrorLayer,
  type FormErrorStore,
} from "./form-error-store";
// Re-exported so the ejection registry ships the shared value reader with the
// `use-form` hook item.
export { readFormValues } from "./read-form-values";

/**
 * Headless form hook for React 19.
 * Provides DOM-first, zero-rerender form state management, Standard Schema support,
 * and native HTML5 constraint validation with auto-focus error UX.
 */
const EMPTY_DEFAULTS = {} as const;

export function useForm<TValues extends Record<string, unknown> = Record<string, unknown>>({
  defaultValues = EMPTY_DEFAULTS as Partial<TValues>,
  schema,
  mode = "onSubmit",
  revalidateMode = "onChange",
  messages,
  scrollOnError = true,
}: UseFormOptions<TValues> = {}): UseFormReturn<TValues> {
  const formRef = useRef<HTMLFormElement | null>(null);
  const fieldsRef = useRef<Map<string, RegisteredField>>(new Map());
  // Latest defaults for the (stable) field ref callbacks.
  const defaultValuesRef = useRef(defaultValues);
  defaultValuesRef.current = defaultValues;
  // Guards against concurrent submits and stale async validation results.
  const isSubmittingRef = useRef(false);
  // True while `reset()` writes defaults; field handlers must not re-mark fields
  // dirty or re-run validation for the synthetic events that update controlled
  // inputs.
  const isResettingRef = useRef(false);
  const validationSeqRef = useRef<Map<string, number>>(new Map());
  // `isValid` stays `undefined` until the first submit validation runs.
  const hasValidatedRef = useRef(false);
  // Bumped by `reset()` so an in-flight submit's continuation is discarded.
  const submitTokenRef = useRef(0);

  const {
    errors,
    touched,
    dirty,
    setErrorsState,
    setFieldError,
    clearFieldError,
    setErrors,
    markTouched,
    markDirty,
    resetFieldState,
  } = useFormErrors();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Helper to extract typed values from registered elements or form FormData
  const getValues = useCallback((): TValues => {
    return {
      ...defaultValuesRef.current,
      ...readFormValues(formRef.current, fieldsRef.current.values()),
    } as TValues;
  }, []);

  // Write a field's DOM value without touching dirty state (used by `reset`,
  // which must not mark the freshly-reset form as dirty). When `dispatch` is
  // set, native input/change events are fired so controlled inputs re-render.
  const applyDomValue = useCallback((name: string, value: unknown, dispatch = false) => {
    const element = fieldsRef.current.get(name)?.element;
    if (!element) return;

    if ("type" in element && element.type === "radio") {
      const choices = choiceElements(element, name, "radio");
      if (value === undefined || value === null || value === "") {
        for (const choice of choices) {
          if (dispatch) {
            syncChoice(choice, false);
          } else {
            setNativeProperty(choice, "checked", false);
          }
        }
      } else {
        const match = findChoiceElement(element, name, "radio", String(value));
        for (const choice of choices) {
          if (choice !== match) setNativeProperty(choice, "checked", false);
        }
        if (match) {
          if (dispatch) {
            syncChoice(match, true);
          } else {
            setNativeProperty(match, "checked", true);
          }
        }
      }
      return;
    }

    if ("type" in element && element.type === "checkbox") {
      if (Array.isArray(value)) {
        const selected = new Set(value.map(String));
        for (const choice of choiceElements(element, name, "checkbox")) {
          const checked = selected.has(choice.value);
          if (dispatch) {
            syncChoice(choice, checked);
          } else {
            setNativeProperty(choice, "checked", checked);
          }
        }
      } else if (dispatch) {
        syncChoice(element as HTMLInputElement, Boolean(value));
      } else {
        setNativeProperty(element, "checked", Boolean(value));
      }
      return;
    }

    if (element.tagName === "SELECT" && (element as HTMLSelectElement).multiple) {
      const selected = new Set(Array.isArray(value) ? value.map(String) : [String(value)]);
      for (const option of Array.from((element as HTMLSelectElement).options)) {
        option.selected = selected.has(option.value);
      }
    } else {
      setNativeProperty(
        element,
        "value",
        value === undefined || value === null ? "" : String(value),
      );
    }

    if (dispatch && typeof element.dispatchEvent === "function") {
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, []);

  // Set single field value imperatively (DOM-first)
  const setValue = useCallback(
    (name: string, value: unknown) => {
      const field = fieldsRef.current.get(name);
      if (!field?.element) return;
      applyDomValue(name, value, true);
      markDirty(name);
    },
    [applyDomValue, markDirty],
  );

  // Validate a single field
  const validateField = useCallback(
    async (name: string): Promise<string | undefined> => {
      // Every run invalidates older async results, even when this run stops at a
      // synchronous constraint error. Otherwise a stale schema result can clear
      // an error that is newer than itself.
      const seq = (validationSeqRef.current.get(name) ?? 0) + 1;
      validationSeqRef.current.set(name, seq);
      const isCurrent = () => validationSeqRef.current.get(name) === seq;

      const field = fieldsRef.current.get(name);
      let error = validateFieldConstraints(field, messages, formRef.current);

      // Check schema validation for this field (async — guard against races and rejections)
      if (!error && schema) {
        const values = getValues();
        try {
          const schemaResult = await validateWithSchema(schema, values);

          // A newer validation for this field started while we awaited; drop the
          // stale result instead of overwriting the fresh error/clear.
          if (!isCurrent()) {
            return undefined;
          }
          if (Object.hasOwn(schemaResult.errors, name) && schemaResult.errors[name]) {
            error = schemaResult.errors[name];
          }
        } catch (err) {
          if (!isCurrent()) {
            return undefined;
          }
          error = err instanceof Error ? err.message : "Validation failed";
        }
      }

      if (!isCurrent()) {
        return undefined;
      }

      if (error) {
        setFieldError(name, error);
      } else {
        clearFieldError(name);
      }

      return error;
    },
    [clearFieldError, getValues, messages, schema, setFieldError],
  );

  // Register an input field
  const register = useFormRegister({
    fieldsRef,
    defaultValuesRef,
    isResettingRef,
    errors,
    mode,
    revalidateMode,
    isSubmitted,
    validateField,
    markTouched,
    markDirty,
  });

  // Reset form
  const reset = useCallback(
    (newValues?: Partial<TValues>) => {
      resetFieldState();
      setIsSubmitted(false);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
      // A reset invalidates any unknown validity state and cancels the
      // continuation of an in-flight submit (its `onValid` tail is dropped).
      hasValidatedRef.current = false;
      submitTokenRef.current += 1;
      // Also invalidate in-flight per-field schema validation: bump every
      // sequence token so a late result cannot repopulate errors after reset.
      for (const [name, seq] of validationSeqRef.current) {
        validationSeqRef.current.set(name, seq + 1);
      }

      if (formRef.current) {
        const flagged = formRef.current as HTMLFormElement & {
          [PROGRAMMATIC_RESET]?: boolean;
        };
        flagged[PROGRAMMATIC_RESET] = true;
        try {
          formRef.current.reset();
        } finally {
          delete flagged[PROGRAMMATIC_RESET];
        }
      }

      // Apply defaults without marking fields dirty. Dispatching input/change
      // also updates controlled inputs, which would otherwise re-assert the old
      // React value on the next render.
      const valuesToApply = { ...defaultValuesRef.current, ...(newValues ?? {}) };
      isResettingRef.current = true;
      try {
        for (const [name, val] of Object.entries(valuesToApply)) {
          applyDomValue(name, val, true);
        }
        // Fields without a default keep React's old controlled value unless they
        // are notified of the DOM state restored by the native reset.
        for (const [name, field] of Array.from(fieldsRef.current.entries())) {
          if (Object.hasOwn(valuesToApply, name)) continue;
          if (!field.element) continue;
          const value = isReactControlled(field.element)
            ? emptyFieldValue(field)
            : readFieldDomValue(field);
          applyDomValue(name, value, true);
        }
      } finally {
        isResettingRef.current = false;
      }
    },
    [applyDomValue, resetFieldState],
  );

  // Handle form submission
  const handleSubmit = useCallback(
    (
      onValid?: (values: TValues, event?: SubmitEvent<HTMLFormElement>) => void | Promise<void>,
      onInvalid?: (errors: Record<string, string>, event?: SubmitEvent<HTMLFormElement>) => void,
    ) => {
      return async (event?: SubmitEvent<HTMLFormElement>): Promise<void> => {
        if (event) {
          event.preventDefault();
        }

        // Ignore re-entrant submits (rapid double clicks / Enter + click) so the
        // valid handler runs at most once per in-flight submission.
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        const token = submitTokenRef.current;
        // Invalidate any in-flight per-field validations so they cannot
        // overwrite submit-time errors or clear errors after submit finishes.
        for (const [fieldName, seq] of validationSeqRef.current) {
          validationSeqRef.current.set(fieldName, seq + 1);
        }

        setIsSubmitted(true);
        setIsSubmitting(true);

        try {
          let values = getValues();
          let collectedErrors: Record<string, string> = {};
          let firstInvalidName: string | undefined;
          let settled = false;
          let output: TValues | undefined;

          for (let attempt = 0; attempt < MAX_SUBMIT_VALIDATION_ATTEMPTS; attempt += 1) {
            const result = await collectFormErrors({
              values,
              fields: fieldsRef.current.values(),
              form: formRef.current,
              schema,
              messages,
            });

            // `reset()` ran while validation was in flight: drop the stale result
            // instead of re-populating errors / firing the valid handler.
            if (submitTokenRef.current !== token) return;

            // Fields changed during async validation: revalidate the fresh values
            // instead of applying results for a snapshot that is no longer current.
            const currentValues = getValues();
            if (sameFormValues(values, currentValues)) {
              collectedErrors = result.errors;
              firstInvalidName = result.firstInvalidName;
              output = result.output as TValues | undefined;
              settled = true;
              break;
            }
            if (attempt === MAX_SUBMIT_VALIDATION_ATTEMPTS - 1) break;
            values = currentValues;
          }

          // Values kept changing through the attempt bound: discard stale result.
          if (!settled) return;

          hasValidatedRef.current = true;
          const hasErrors = Object.keys(collectedErrors).length > 0;

          if (hasErrors) {
            setErrorsState(collectedErrors);

            if (onInvalid) {
              onInvalid(collectedErrors, event);
            }

            // Auto-focus on first invalid field
            if (scrollOnError && firstInvalidName) {
              focusFirstInvalidField(
                firstInvalidName,
                (name) => fieldsRef.current.get(name),
                formRef.current,
              );
            }
            return;
          }

          // Form is valid!
          setErrorsState({});

          if (onValid) {
            await onValid(output ?? values, event);
          }
        } finally {
          // A reset invalidated this submission; its `finally` must not clear
          // the submitting state of a newer submission that started after it.
          if (submitTokenRef.current === token) {
            isSubmittingRef.current = false;
            setIsSubmitting(false);
          }
        }
      };
    },
    [getValues, messages, schema, scrollOnError, setErrorsState],
  );

  const isValid = hasValidatedRef.current ? Object.keys(errors).length === 0 : undefined;

  return {
    formRef: formRef as RefObject<HTMLFormElement | null>,
    errors,
    touched,
    dirty,
    isSubmitting,
    isValid,
    register,
    handleSubmit,
    setFieldError,
    clearFieldError,
    setErrors,
    reset,
    getValues,
    setValue,
  };
}
