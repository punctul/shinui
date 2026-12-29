import type { DocItem } from "../../types";

export const doc = {
  slug: "form",
  title: "Form & Validation",
  description:
    "Progressive form suite with HTML5 constraint validation, Standard Schema (Zod/Valibot) support, and React 19 Server Action integration.",
  rsc: false,
  npmImport:
    'import { Form, FormField, FormLabel, FormControl, FormDescription, FormMessage, FormSubmit } from "@punctul/core/form";',
  props: [
    {
      component: "Form",
      name: "action",
      type: "string | ((formData: FormData) => void | Promise<void>)",
      defaultValue: "undefined",
      description: "React 19 Server Action or standard HTTP POST URL for progressive enhancement",
    },
    {
      component: "Form",
      name: "schema",
      type: "SchemaOrValidator<Record<string, unknown>>",
      defaultValue: "undefined",
      description:
        "Standard Schema (Zod v3.24+, Valibot v1+, ArkType) or custom validator function",
    },
    {
      component: "Form",
      name: "serverErrors",
      type: "Record<string, string | string[]>",
      defaultValue: "undefined",
      description: "Server-side field validation errors (from React 19 useActionState)",
    },
    {
      component: "Form",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description:
        "Vertical spacing density scale between fields. Individual controls and FormSubmit keep their own density unless set explicitly",
    },
    {
      component: "Form",
      name: "scrollOnError",
      type: "boolean",
      defaultValue: "true",
      description: "Automatically smooth scroll and focus the first invalid field upon error",
    },
    {
      component: "Form",
      name: "form",
      type: "UseFormReturn<Record<string, unknown>>",
      description:
        "Optional headless form instance from useForm(); its errors, setFieldError and formRef are wired in",
    },
    {
      component: "Form",
      name: "messages",
      type: "ConstraintValidationMessages",
      description:
        "Custom HTML5 constraint-validation error messages (valueMissing, typeMismatch, …)",
    },
    {
      component: "Form",
      name: "onSubmit",
      type: "(event: SubmitEvent<HTMLFormElement>, data: FormData) => void | Promise<void>",
      description:
        "Client-side submit callback invoked after schema and HTML5 validation pass. Read `data` rather than `event.currentTarget`, which is cleared after a schema runs",
    },
    {
      component: "FormField",
      name: "name",
      type: "string",
      required: true,
      description: "Unique field identifier linking label, control, and validation messages",
    },
    {
      component: "FormField",
      name: "children",
      type: "ReactNode",
      required: true,
      description:
        "Field contents wiring FormLabel/FormControl/FormDescription/FormMessage via context",
    },
    {
      component: "FormLabel",
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description:
        "Appends the required asterisk and wires aria-required/native required after mount. Set required on the control too for no-JS progressive enhancement",
    },
    {
      component: "FormControl",
      name: "children",
      type: "ReactNode | ((field: FormControlFieldProps) => ReactNode)",
      required: true,
      description:
        "Input, trigger, or group control injected with accessibility IDs, aria-labelledby, and error attributes",
    },
    {
      component: "FormDescription",
      name: "children",
      type: "ReactNode",
      description:
        "Helper guidance text bound via aria-describedby after mount (set aria-describedby directly on the control for SSR/no-JS parity)",
    },
    {
      component: "FormMessage",
      name: "children",
      type: "ReactNode",
      description: "Validation error message slot bound via aria-errormessage",
    },
    {
      component: "FormMessage",
      name: "error",
      type: "ReactNode",
      description: "Optional manual error override; falls back to the field context error",
    },
    {
      component: "FormErrorSummary",
      name: "heading",
      type: "ReactNode | null",
      defaultValue: "'Please fix the following errors'",
      description: "Summary heading; pass null to render only the list",
    },
    {
      component: "FormErrorSummary",
      name: "scrollOnClick",
      type: "boolean",
      defaultValue: "true",
      description: "Focus and scroll the matching field when an error is activated",
    },
    {
      component: "FormSubmit",
      name: "loadingIndicator",
      type: "ReactNode",
      defaultValue: 'built-in <span className="shin-form-spinner" />',
      description: "Custom loading indicator shown while the form submission is pending",
    },
  ],
} satisfies DocItem;
