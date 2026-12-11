<!-- AUTO-GENERATED from apps/docs/content/components/form/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Form & Validation

> React Server Component (RSC) · [Live documentation](/docs/components/form)

Web Platform-First, progressively enhanced compound form suite with HTML5 balloon suppression, Standard Schema (Zod/Valibot) validation, and React 19 Server Actions integration.

## Installation

Eject the source into your project:

```bash
npx shinui add form
```

Or import the published package:

```tsx
import { Form, FormField, FormLabel, FormControl, FormDescription, FormMessage, FormSubmit } from "@punctul/core/form";
```

## Props

### Form

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| action | string \| ((formData: FormData) => void \| Promise<void>) | undefined | React 19 Server Action or standard HTTP POST URL for progressive enhancement |
| schema | SchemaOrValidator<Record<string, unknown>> | undefined | Standard Schema (Zod v3.24+, Valibot v1+, ArkType) or custom validator function |
| serverErrors | Record<string, string \| string[]> | undefined | Server-side field validation errors (from React 19 useActionState) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Vertical spacing density scale between fields |
| scrollOnError | boolean | true | Automatically smooth scroll and focus the first invalid field upon error |
| form | UseFormReturn<Record<string, unknown>> | — | Optional headless form instance from useForm(); its errors, setFieldError and formRef are wired in |
| messages | ConstraintValidationMessages | — | Custom HTML5 constraint-validation error messages (valueMissing, typeMismatch, …) |
| onSubmit | (event: SubmitEvent<HTMLFormElement>) => void \| Promise<void> | — | Client-side submit callback invoked after schema and HTML5 validation pass |

### FormField

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| name * | string | — | Unique field identifier linking label, control, and validation messages |
| children * | ReactNode | — | Field contents wiring FormLabel/FormControl/FormDescription/FormMessage via context |

### FormLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| required | boolean | false | Appends visual required indicator asterisk and sets aria-required |

### FormControl

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children * | ReactNode \| ((field: FormControlFieldProps) => ReactNode) | — | Input or control element injected with accessibility IDs and error attributes |

### FormDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Helper guidance text bound via aria-describedby |

### FormMessage

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Validation error message slot bound via aria-errormessage |
| error | ReactNode | — | Optional manual error override; falls back to the field context error |

### FormErrorSummary

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| heading | ReactNode \| null | 'Please fix the following errors' | Summary heading; pass null to render only the list |
| scrollOnClick | boolean | true | Focus and scroll the matching field when an error is activated |

### FormSubmit

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| loadingIndicator | ReactNode | built-in <span className="shin-form-spinner" /> | Custom loading indicator shown while the form submission is pending |

## Source

/docs/components/form
