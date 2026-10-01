import type { RefObject, SubmitEvent } from "react";

/**
 * Standard Schema V1 Specification
 * Co-authored by authors of Zod, Valibot, ArkType.
 * Enables zero-dependency type-safe schema validation.
 */
export interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}

export interface StandardSchemaV1Success<T = unknown> {
  readonly value: T;
  readonly issues?: undefined;
}

export interface StandardSchemaV1Failure {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>;
}

export type StandardSchemaV1Result<T = unknown> =
  | StandardSchemaV1Success<T>
  | StandardSchemaV1Failure;

export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (
      value: unknown,
    ) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
    readonly types?: {
      readonly input: Input;
      readonly output: Output;
    };
  };
}

export type CustomValidator<TValues extends Record<string, unknown> = Record<string, unknown>> = (
  values: TValues,
) => Record<string, string> | Promise<Record<string, string>>;

export type SchemaOrValidator<TValues extends Record<string, unknown> = Record<string, unknown>> =
  | StandardSchemaV1<unknown, TValues>
  | CustomValidator<TValues>;

/**
 * Custom constraint validation error messages.
 */
export interface ConstraintValidationMessages {
  valueMissing?: string;
  typeMismatch?: string;
  patternMismatch?: string;
  tooShort?: string;
  tooLong?: string;
  rangeUnderflow?: string;
  rangeOverflow?: string;
  stepMismatch?: string;
  badInput?: string;
  customError?: string;
}

export type ValidationMode = "onSubmit" | "onBlur" | "onChange";

export interface RegisterOptions {
  required?: boolean | string | undefined;
  pattern?: string | undefined;
  min?: number | string | undefined;
  max?: number | string | undefined;
  minLength?: number | undefined;
  maxLength?: number | undefined;
  validate?: ((value: unknown) => string | boolean | undefined) | undefined;
}

export interface FieldRegisterProps {
  name: string;
  id: string;
  ref: (element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null) => void;
  onBlur: (event: React.FocusEvent<HTMLElement>) => void;
  onChange: (event: React.ChangeEvent<HTMLElement>) => void;
  "aria-invalid"?: "true" | undefined;
  "aria-describedby"?: string | undefined;
  required?: boolean | undefined;
  pattern?: string | undefined;
  min?: number | string | undefined;
  max?: number | string | undefined;
  minLength?: number | undefined;
  maxLength?: number | undefined;
}

export interface UseFormOptions<TValues extends Record<string, unknown> = Record<string, unknown>> {
  defaultValues?: Partial<TValues>;
  schema?: SchemaOrValidator<TValues>;
  mode?: ValidationMode;
  revalidateMode?: "onChange" | "onBlur";
  messages?: ConstraintValidationMessages;
  scrollOnError?: boolean;
}

export interface UseFormReturn<TValues extends Record<string, unknown> = Record<string, unknown>> {
  formRef: RefObject<HTMLFormElement | null>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  dirty: Record<string, boolean>;
  isSubmitting: boolean;
  /**
   * Whether the form is currently valid. `undefined` until the first submit
   * validation runs (an unvalidated form is unknown, not valid).
   */
  isValid: boolean | undefined;
  register: (name: string, options?: RegisterOptions) => FieldRegisterProps;
  handleSubmit: (
    onValid?: (values: TValues, event?: SubmitEvent<HTMLFormElement>) => void | Promise<void>,
    onInvalid?: (errors: Record<string, string>, event?: SubmitEvent<HTMLFormElement>) => void,
  ) => (event?: SubmitEvent<HTMLFormElement>) => Promise<void>;
  setFieldError: (name: string, error: string) => void;
  clearFieldError: (name: string) => void;
  setErrors: (errors: Record<string, string>) => void;
  reset: (newValues?: Partial<TValues>) => void;
  getValues: () => TValues;
  setValue: (name: string, value: unknown) => void;
}
