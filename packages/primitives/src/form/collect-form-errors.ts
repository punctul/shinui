import { getConstraintErrorMessage } from "./constraint-validation";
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
}

export interface CollectConstraintErrorsOptions {
  fields: Iterable<ValidatableField>;
  form?: HTMLFormElement | null | undefined;
  messages?: ConstraintValidationMessages | undefined;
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

  for (const field of fields) {
    const el = field.element;
    if (!el) continue;

    if (field.options?.validate && !Object.hasOwn(errors, field.name)) {
      const val =
        "type" in el && el.type === "checkbox" ? (el as HTMLInputElement).checked : el.value;
      const res = field.options.validate(val);
      if (typeof res === "string" && res) {
        errors[field.name] = res;
      } else if (res === false) {
        errors[field.name] = "Invalid value";
      }
    }

    if (!Object.hasOwn(errors, field.name) && "checkValidity" in el && !el.checkValidity()) {
      errors[field.name] = getConstraintErrorMessage(
        el,
        getFieldConstraintMessages(field, messages),
      );
    }
  }

  if (form) {
    const elements = Array.from(form.elements) as Array<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >;
    for (const el of elements) {
      if ((el as { disabled?: boolean }).disabled) continue;
      if ("checkValidity" in el && !el.checkValidity()) {
        const name = el.getAttribute("name") || "_form";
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

  // 1. Standard Schema / custom validator
  if (schema) {
    const schemaResult = await validateWithSchema(schema, values);
    if (!schemaResult.isValid) {
      Object.assign(errors, schemaResult.errors);
    }
  }

  // 2. Per-field + HTML5 constraint validation
  const constraint = collectConstraintErrors({ fields, form, messages });
  Object.assign(errors, constraint.errors);

  return { errors, firstInvalidName: Object.keys(errors)[0] };
}
