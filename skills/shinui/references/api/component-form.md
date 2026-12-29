<!-- AUTO-GENERATED from apps/docs/content/components/form/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Form & Validation

> Client component · [Live documentation](/docs/components/form)

Progressive form suite with HTML5 constraint validation, Standard Schema (Zod/Valibot) support, and React 19 Server Action integration.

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
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Vertical spacing density scale between fields. Individual controls and FormSubmit keep their own density unless set explicitly |
| scrollOnError | boolean | true | Automatically smooth scroll and focus the first invalid field upon error |
| form | UseFormReturn<Record<string, unknown>> | — | Optional headless form instance from useForm(); its errors, setFieldError and formRef are wired in |
| messages | ConstraintValidationMessages | — | Custom HTML5 constraint-validation error messages (valueMissing, typeMismatch, …) |
| onSubmit | (event: SubmitEvent<HTMLFormElement>, data: FormData) => void \| Promise<void> | — | Client-side submit callback invoked after schema and HTML5 validation pass. Read `data` rather than `event.currentTarget`, which is cleared after a schema runs |

### FormField

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| name * | string | — | Unique field identifier linking label, control, and validation messages |
| children * | ReactNode | — | Field contents wiring FormLabel/FormControl/FormDescription/FormMessage via context |

### FormLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| required | boolean | false | Appends the required asterisk and wires aria-required/native required after mount. Set required on the control too for no-JS progressive enhancement |

### FormControl

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children * | ReactNode \| ((field: FormControlFieldProps) => ReactNode) | — | Input, trigger, or group control injected with accessibility IDs, aria-labelledby, and error attributes |

### FormDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Helper guidance text bound via aria-describedby after mount (set aria-describedby directly on the control for SSR/no-JS parity) |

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
