import type { DocItem } from "../../types";

export const doc = {
  slug: "use-form",
  title: "useForm",
  description:
    "Headless form state and validation engine for React 19. Uncontrolled DOM-first performance, Standard Schema (~standard) adapter, and HTML5 constraint validation.",
  rsc: false,
  npmImport: 'import { useForm } from "@punctul/primitives/form";',
  props: [
    {
      name: "defaultValues",
      type: "Partial<TValues>",
      defaultValue: "{}",
      description: "Initial form values for uncontrolled fields",
    },
    {
      name: "schema",
      type: "SchemaOrValidator<TValues>",
      defaultValue: "undefined",
      description: "Standard Schema (Zod/Valibot/ArkType) or custom validator function",
    },
    {
      name: "mode",
      type: "'onSubmit' | 'onBlur' | 'onChange'",
      defaultValue: "'onSubmit'",
      description: "Validation trigger mode",
    },
    {
      name: "revalidateMode",
      type: '"onChange" | "onBlur"',
      defaultValue: '"onChange"',
      description: "Revalidation trigger mode applied after the first submit",
    },
    {
      name: "messages",
      type: "ConstraintValidationMessages",
      description: "Custom overrides for HTML5 constraint-validation error messages",
    },
    {
      name: "scrollOnError",
      type: "boolean",
      defaultValue: "true",
      description:
        "Auto-focus and smooth scroll to the first invalid field upon validation failure",
    },
    {
      component: "readFormValues",
      name: "form / overlay",
      type: "(form: HTMLFormElement | null, overlay?: Iterable<{ name, element }>) => Record<string, unknown>",
      description:
        "Companion export from @punctul/primitives/form: reads form values with HTML5 coercion (numbers, checkboxes, radio groups and <select multiple> as arrays); backs useForm().getValues",
    },
  ],
  returnType: "UseFormReturn<TValues>",
  returns: [
    {
      name: "register",
      type: "(name: string, options?: RegisterOptions) => FieldRegisterProps",
      description: "Binds name, ref callback, onBlur, and onChange to form inputs",
    },
    {
      name: "handleSubmit",
      type: "(onValid?: (values: TValues, event?: SubmitEvent<HTMLFormElement>) => void | Promise<void>, onInvalid?: (errors: Record<string, string>, event?: SubmitEvent<HTMLFormElement>) => void) => (event?: SubmitEvent<HTMLFormElement>) => Promise<void>",
      description: "Validates form before executing callback with parsed values",
    },
    {
      name: "errors",
      type: "Record<string, string>",
      description: "Map of current field validation error messages",
    },
    {
      name: "isSubmitting",
      type: "boolean",
      description: "True while handleSubmit async callback is executing",
    },
    {
      name: "isValid",
      type: "boolean | undefined",
      description:
        "Undefined until the first submit validation; afterwards true when no errors remain",
    },
    {
      name: "reset",
      type: "(newValues?: Partial<TValues>) => void",
      description: "Resets all form fields and clears validation errors",
    },
    {
      name: "setValue",
      type: "(name: string, value: unknown) => void",
      description: "Programmatically updates a field value",
    },
    {
      name: "formRef",
      type: "RefObject<HTMLFormElement | null>",
      description: "Ref to attach to the form element",
    },
    {
      name: "touched",
      type: "Record<string, boolean>",
      description: "Map of fields that have been blurred",
    },
    {
      name: "dirty",
      type: "Record<string, boolean>",
      description: "Map of fields whose values have been modified",
    },
    {
      name: "setFieldError",
      type: "(name: string, error: string) => void",
      description: "Sets the error message for a single field",
    },
    {
      name: "clearFieldError",
      type: "(name: string) => void",
      description: "Clears the error message for a single field",
    },
    {
      name: "setErrors",
      type: "(errors: Record<string, string>) => void",
      description: "Replaces the entire error map",
    },
    {
      name: "getValues",
      type: "() => TValues",
      description: "Returns the current values of all fields (FormData + registered refs)",
    },
  ],
} satisfies DocItem;
