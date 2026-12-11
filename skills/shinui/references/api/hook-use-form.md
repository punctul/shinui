<!-- AUTO-GENERATED from apps/docs/content/hooks/use-form/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useForm

> Headless utility hook · [Live documentation](/docs/hooks/use-form)

Headless form state and validation engine for React 19. Uncontrolled DOM-first performance, Standard Schema (~standard) adapter, and HTML5 constraint validation.

## Installation

Eject the source into your project:

```bash
npx shinui add use-form
```

Or import the published package:

```tsx
import { useForm } from "@punctul/primitives/form";
```

## Parameters & options

### Root component

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| defaultValues | Partial<TValues> | {} | Initial form values for uncontrolled fields |
| schema | SchemaOrValidator<TValues> | undefined | Standard Schema (Zod/Valibot/ArkType) or custom validator function |
| mode | 'onSubmit' \| 'onBlur' \| 'onChange' | 'onSubmit' | Validation trigger mode |
| revalidateMode | "onChange" \| "onBlur" | "onChange" | Revalidation trigger mode applied after the first submit |
| messages | ConstraintValidationMessages | — | Custom overrides for HTML5 constraint-validation error messages |
| scrollOnError | boolean | true | Auto-focus and smooth scroll to the first invalid field upon validation failure |

### readFormValues

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| form / overlay | (form: HTMLFormElement \| null, overlay?: Iterable<{ name, element }>) => Record<string, unknown> | — | Companion export from @punctul/primitives/form: reads form values with HTML5 coercion (numbers, checkboxes, radio groups and <select multiple> as arrays); backs useForm().getValues |

## Return value

Signature: `UseFormReturn<TValues>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| register | (name: string, options?: RegisterOptions) => FieldRegisterProps | Binds name, ref callback, onBlur, and onChange to form inputs |
| handleSubmit | (onValid?: (values: TValues, event?: SubmitEvent<HTMLFormElement>) => void \| Promise<void>, onInvalid?: (errors: Record<string, string>, event?: SubmitEvent<HTMLFormElement>) => void) => (event?: SubmitEvent<HTMLFormElement>) => Promise<void> | Validates form before executing callback with parsed values |
| errors | Record<string, string> | Map of current field validation error messages |
| isSubmitting | boolean | True while handleSubmit async callback is executing |
| isValid | boolean \| undefined | Undefined until the first submit validation; afterwards true when no errors remain |
| reset | (newValues?: Partial<TValues>) => void | Resets all form fields and clears validation errors |
| setValue | (name: string, value: unknown) => void | Programmatically updates a field value |
| formRef | RefObject<HTMLFormElement \| null> | Ref to attach to the form element |
| touched | Record<string, boolean> | Map of fields that have been blurred |
| dirty | Record<string, boolean> | Map of fields whose values have been modified |
| setFieldError | (name: string, error: string) => void | Sets the error message for a single field |
| clearFieldError | (name: string) => void | Clears the error message for a single field |
| setErrors | (errors: Record<string, string>) => void | Replaces the entire error map |
| getValues | () => TValues | Returns the current values of all fields (FormData + registered refs) |

## Source

/docs/hooks/use-form
