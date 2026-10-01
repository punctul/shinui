import { type ChangeEvent, type FocusEvent, type RefObject, useCallback } from "react";
import { toFieldId } from "./form-field-id";
import type { FieldRegisterProps, RegisterOptions, ValidationMode } from "./types";

export interface RegisteredField {
  name: string;
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
  options?: RegisterOptions | undefined;
  /** Stable ref callback so error-state changes never re-run it (and never re-apply defaults). */
  ref?:
    | ((el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null) => void)
    | undefined;
}

interface UseFormRegisterOptions<TValues extends Record<string, unknown>> {
  fieldsRef: RefObject<Map<string, RegisteredField>>;
  defaultValuesRef: RefObject<Partial<TValues>>;
  isResettingRef: RefObject<boolean>;
  errors: Record<string, string>;
  mode: ValidationMode;
  revalidateMode: "onChange" | "onBlur";
  isSubmitted: boolean;
  validateField: (name: string) => Promise<string | undefined>;
  markTouched: (name: string) => void;
  markDirty: (name: string) => void;
}

/**
 * Field registration for `useForm`. Each field gets a stable ref callback and
 * native constraint attributes, so validation state changes never detach inputs.
 */
export function useFormRegister<TValues extends Record<string, unknown>>({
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
}: UseFormRegisterOptions<TValues>) {
  return useCallback(
    (name: string, options?: RegisterOptions): FieldRegisterProps => {
      let field = fieldsRef.current.get(name);
      if (!field) {
        field = { name, element: null, options };
        fieldsRef.current.set(name, field);
      }
      field.options = options;

      // Lazily build a stable ref callback (cached on the field) so that
      // re-creating `register` when error state changes never detaches and
      // re-runs it — which would re-apply defaults over user input.
      let refCallback = field.ref;
      if (!refCallback) {
        const target = field;
        refCallback = (el) => {
          target.element = el;
          if (!el) {
            // Field unmounted: drop it so dynamically-rendered fields cannot
            // accumulate in the registry for the form's lifetime.
            if (fieldsRef.current.get(name) === target) {
              fieldsRef.current.delete(name);
            }
            return;
          }
          const def = defaultValuesRef.current[name as keyof TValues];
          if (def === undefined) return;
          if (el.tagName === "SELECT") {
            const select = el as HTMLSelectElement;
            if (select.multiple && Array.isArray(def)) {
              const selected = new Set(def.map(String));
              for (const option of Array.from(select.options)) {
                option.selected = selected.has(option.value);
              }
            } else {
              select.value = String(def);
            }
          } else if ("type" in el && el.type === "checkbox") {
            (el as HTMLInputElement).checked = Boolean(def);
          } else if ("type" in el && el.type === "radio") {
            (el as HTMLInputElement).checked = el.value === String(def);
          } else if (!el.value) {
            el.value = String(def);
          }
        };
        target.ref = refCallback;
      }

      const isRequired = typeof options?.required === "string" ? true : !!options?.required;

      return {
        name,
        id: toFieldId(name),
        ref: refCallback,
        required: isRequired,
        pattern: options?.pattern,
        min: options?.min,
        max: options?.max,
        minLength: options?.minLength,
        maxLength: options?.maxLength,
        "aria-invalid": Object.hasOwn(errors, name) && errors[name] ? "true" : undefined,
        "aria-describedby":
          Object.hasOwn(errors, name) && errors[name] ? toFieldId(name, "-error") : undefined,
        onBlur: (_e: FocusEvent<HTMLElement>) => {
          if (isResettingRef.current) return;
          markTouched(name);
          if (mode === "onBlur" || (isSubmitted && revalidateMode === "onBlur")) {
            validateField(name);
          }
        },
        onChange: (_e: ChangeEvent<HTMLElement>) => {
          if (isResettingRef.current) return;
          markDirty(name);
          if (mode === "onChange" || (isSubmitted && revalidateMode === "onChange")) {
            validateField(name);
          }
        },
      };
    },
    [
      errors,
      isSubmitted,
      mode,
      revalidateMode,
      validateField,
      markTouched,
      markDirty,
      defaultValuesRef,
      fieldsRef,
      isResettingRef,
    ],
  );
}
