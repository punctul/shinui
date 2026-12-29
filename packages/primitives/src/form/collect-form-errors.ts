import { DEFAULT_CONSTRAINT_MESSAGES, getConstraintErrorMessage } from "./constraint-validation";
import { isDisabledControl, readFormValues } from "./read-form-values";
import { validateWithSchema } from "./standard-schema";
import type { ConstraintValidationMessages, RegisterOptions, SchemaOrValidator } from "./types";

export interface ValidatableField {
  name: string;
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
  options?: RegisterOptions | undefined;
}

/**
 * Constraint-validation messages for a field: a string `required` option is
 * that field's custom `valueMissing` message. Shared by submit-time and
 * field-level validation so both paths report the same text.
 */
export function getFieldConstraintMessages(
  field: Pick<ValidatableField, "options"> | undefined,
  messages?: ConstraintValidationMessages,
): ConstraintValidationMessages | undefined {
  return typeof field?.options?.required === "string"
    ? { ...messages, valueMissing: field.options.required }
    : messages;
}

export interface CollectFormErrorsOptions<TValues extends Record<string, unknown>> {
  values: TValues;
  fields: Iterable<ValidatableField>;
  form?: HTMLFormElement | null | undefined;
  schema?: SchemaOrValidator<TValues> | undefined;
  messages?: ConstraintValidationMessages | undefined;
}

export interface CollectFormErrorsResult {
  errors: Record<string, string>;
  /** Name of the first invalid field, for focus/scroll UX. */
  firstInvalidName: string | undefined;
  /** The schema's output, when it validated successfully. */
  output?: Record<string, unknown> | undefined;
}

export interface CollectConstraintErrorsOptions {
  fields: Iterable<ValidatableField>;
  form?: HTMLFormElement | null | undefined;
  messages?: ConstraintValidationMessages | undefined;
}

/**
 * Validates a single registered field using its custom `validate` callback and
 * native HTML5 constraint validation. Shared by `useForm.validateField` and
 * `collectConstraintErrors` so both paths apply identical rules.
 */
export function validateFieldConstraints(
  field: ValidatableField | undefined,
  messages?: ConstraintValidationMessages,
  form?: HTMLFormElement | null | undefined,
  formValues?: Record<string, unknown>,
): string | undefined {
  const el = field?.element;
  if (!field || !el) return undefined;
  if (isDisabledControl(el)) return undefined;

  if (field.options?.validate) {
    const targetForm = form ?? el.form ?? null;
    let val: unknown;
    if (formValues) {
      val = Object.hasOwn(formValues, field.name) ? formValues[field.name] : "";
    } else if (targetForm) {
      const read = readFormValues(targetForm, [field]);
      val = Object.hasOwn(read, field.name) ? read[field.name] : "";
    } else if (el.tagName === "SELECT" && (el as HTMLSelectElement).multiple) {
      val = Array.from((el as HTMLSelectElement).selectedOptions).map((option) => option.value);
    } else if ("type" in el && el.type === "checkbox") {
      val = (el as HTMLInputElement).checked;
    } else if ("type" in el && el.type === "radio") {
      val = (el as HTMLInputElement).checked ? el.value : "";
    } else {
      val = el.value;
    }
    const res = field.options.validate(val);
    if (typeof res === "string" && res) return res;
    if (res === false) return "Invalid value";
  }

  if ("checkValidity" in el && !el.checkValidity()) {
    return getConstraintErrorMessage(el, getFieldConstraintMessages(field, messages));
  }

  return undefined;
}

/**
 * Synchronous constraint-validation pass (per-field custom validators + HTML5
 * constraint validation + whole-form fallback). Shared by `collectFormErrors`
 * and callers that must stay synchronous when no async schema is involved.
 */
export function collectConstraintErrors({
  fields,
  form,
  messages,
}: CollectConstraintErrorsOptions): CollectFormErrorsResult {
  const errors: Record<string, string> = {};
  const fieldList = Array.isArray(fields) ? fields : Array.from(fields);
  const needsFormValues =
    Boolean(form) && fieldList.some((field) => Boolean(field.element && field.options?.validate));
  const formValues = needsFormValues && form ? readFormValues(form, fieldList) : undefined;

  for (const field of fieldList) {
    if (!field.element || Object.hasOwn(errors, field.name)) continue;
    const error = validateFieldConstraints(field, messages, form, formValues);
    if (error) errors[field.name] = error;
  }

  if (form) {
    const elements = Array.from(form.elements) as Array<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >;
    for (const el of elements) {
      if (isDisabledControl(el)) continue;
      // Hidden inputs are barred from native validation, so Select, DatePicker
      // and friends mark a required one for us.
      if (el.getAttribute("data-shin-required") !== null && el.value === "") {
        const name = el.getAttribute("name") || el.getAttribute("data-shin-name") || "_form";
        if (!Object.hasOwn(errors, name)) {
          errors[name] = { ...DEFAULT_CONSTRAINT_MESSAGES, ...messages }.valueMissing;
        }
        continue;
      }
      if ("checkValidity" in el && !el.checkValidity()) {
        const name = el.getAttribute("name") || el.getAttribute("data-shin-name") || "_form";
        if (!Object.hasOwn(errors, name)) {
          errors[name] = getConstraintErrorMessage(el, messages);
        }
      }
    }
  }

  return { errors, firstInvalidName: Object.keys(errors)[0] };
}

/**
 * Single source of truth for client-side form validation, shared by `useForm`
 * and `<Form>` so the schema → constraint pipeline is never implemented twice.
 * Pure and side-effect free: callers decide what to do with the result.
 */
export async function collectFormErrors<TValues extends Record<string, unknown>>({
  values,
  fields,
  form,
  schema,
  messages,
}: CollectFormErrorsOptions<TValues>): Promise<CollectFormErrorsResult> {
  const errors: Record<string, string> = {};

  let output: Record<string, unknown> | undefined;

  // 1. Standard Schema / custom validator
  if (schema) {
    try {
      const schemaResult = await validateWithSchema(schema, values);
      output = schemaResult.value;
      if (!schemaResult.isValid) {
        Object.assign(errors, schemaResult.errors);
      }
    } catch (err) {
      // A throwing validator/schema is a validation failure, not a rejected
      // submit: surface it through the normal invalid path.
      errors._form = err instanceof Error ? err.message : "Validation failed";
    }
  }

  // 2. Per-field + HTML5 constraint validation
  const constraint = collectConstraintErrors({ fields, form, messages });
  Object.assign(errors, constraint.errors);

  return { errors, firstInvalidName: Object.keys(errors)[0], output };
}
