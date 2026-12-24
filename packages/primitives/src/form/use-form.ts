import { type RefObject, type SubmitEvent, useCallback, useRef, useState } from "react";
import { collectFormErrors, getFieldConstraintMessages } from "./collect-form-errors";
import { getConstraintErrorMessage } from "./constraint-validation";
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
export function useForm<TValues extends Record<string, unknown> = Record<string, unknown>>({
  defaultValues = {},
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
      ...defaultValues,
      ...readFormValues(formRef.current, fieldsRef.current.values()),
    } as TValues;
  }, [defaultValues]);

  // Write a field's DOM value without touching dirty state (used by `reset`,
  // which must not mark the freshly-reset form as dirty). When `dispatch` is
  // set, native input/change events are fired so controlled inputs re-render.
  const applyDomValue = useCallback((name: string, value: unknown, dispatch = false) => {
    const element = fieldsRef.current.get(name)?.element;
    if (!element) return;
    let target: FormElement = element;

    if ("type" in element && element.type === "radio") {
      const match = findChoiceElement(element, name, "radio", String(value));
      if (match) {
        setNativeProperty(match, "checked", true);
        target = match;
      }
    } else if ("type" in element && element.type === "checkbox") {
      if (Array.isArray(value)) {
        const selected = new Set(value.map(String));
        for (const choice of choiceElements(element, name, "checkbox")) {
          setNativeProperty(choice, "checked", selected.has(choice.value));
        }
      } else {
        setNativeProperty(element, "checked", Boolean(value));
      }
    } else if (element.tagName === "SELECT" && (element as HTMLSelectElement).multiple) {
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

    if (dispatch && typeof target.dispatchEvent === "function") {
      target.dispatchEvent(new Event("input", { bubbles: true }));
      target.dispatchEvent(new Event("change", { bubbles: true }));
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
      let error: string | undefined;

      // 1. Check custom options validate function
      if (field?.options?.validate && field.element) {
        const val =
          "type" in field.element && field.element.type === "checkbox"
            ? (field.element as HTMLInputElement).checked
            : field.element.value;
        const res = field.options.validate(val);
        if (typeof res === "string" && res) {
          error = res;
        } else if (res === false) {
          error = "Invalid value";
        }
      }

      // 2. Check HTML5 constraint validation on element
      if (!error && field?.element && "checkValidity" in field.element) {
        if (!field.element.checkValidity()) {
          error = getConstraintErrorMessage(
            field.element,
            getFieldConstraintMessages(field, messages),
          );
        }
      }

      // 3. Check schema validation for this field (async — guard against races)
      if (!error && schema) {
        const values = getValues();
        const schemaResult = await validateWithSchema(schema, values);

        // A newer validation for this field started while we awaited; drop the
        // stale result instead of overwriting the fresh error/clear.
        if (!isCurrent()) {
          return undefined;
        }
        if (schemaResult.errors[name]) {
          error = schemaResult.errors[name];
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
        formRef.current.reset();
      }

      // Apply defaults without marking fields dirty. Dispatching input/change
      // also updates controlled inputs, which would otherwise re-assert the old
      // React value on the next render.
      const valuesToApply = newValues || defaultValues;
      isResettingRef.current = true;
      try {
        for (const [name, val] of Object.entries(valuesToApply)) {
          applyDomValue(name, val, true);
        }
      } finally {
        isResettingRef.current = false;
      }
    },
    [applyDomValue, defaultValues, resetFieldState],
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

        setIsSubmitted(true);
        setIsSubmitting(true);

        try {
          const values = getValues();
          const { errors: collectedErrors, firstInvalidName } = await collectFormErrors({
            values,
            fields: fieldsRef.current.values(),
            form: formRef.current,
            schema,
            messages,
          });

          // `reset()` ran while validation was in flight: drop the stale result
          // instead of re-populating errors / firing the valid handler.
          if (submitTokenRef.current !== token) return;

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
            await onValid(values, event);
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
