import type {
  ConstraintValidationMessages,
  SchemaOrValidator,
  UseFormReturn,
} from "@punctul/primitives/form";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode, SubmitEvent } from "react";
import type { ButtonProps } from "../button";

export interface FormProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  density?: ShinDensity | undefined;
  /**
   * Optional headless form instance from useForm().
   */
  form?: UseFormReturn<Record<string, unknown>> | undefined;
  /**
   * Optional Standard Schema or validator function for client-side validation.
   */
  schema?: SchemaOrValidator<Record<string, unknown>> | undefined;
  /**
   * Server validation errors from React 19 useActionState or Server Actions.
   * Maps field name to error message(s).
   */
  serverErrors?: Record<string, string | string[]> | undefined;
  /**
   * Custom constraint validation error messages.
   */
  messages?: ConstraintValidationMessages | undefined;
  /**
   * Client-side submit callback. `data` is the submitted `FormData`, captured
   * before validation: `event.currentTarget` is already cleared after a `schema`.
   */
  onSubmit?:
    | ((event: SubmitEvent<HTMLFormElement>, data: FormData) => void | Promise<void>)
    | undefined;
  /**
   * Automatically scroll and focus the first invalid field upon error.
   * @default true
   */
  scrollOnError?: boolean | undefined;
}

export interface FormFieldProps extends ComponentProps<"div"> {
  name: string;
  children: ReactNode;
}

export interface FormLabelProps extends ComponentProps<"label"> {
  required?: boolean;
  children?: ReactNode;
}

export interface FormControlFieldProps {
  id: string;
  labelId: string;
  name: string;
  isInvalid: boolean;
  errorId: string;
  descriptionId: string;
  "aria-invalid": "true" | undefined;
  "aria-describedby": string | undefined;
  "aria-labelledby": string | undefined;
  "aria-required": "true" | undefined;
  "aria-errormessage": string | undefined;
  /** Native required attribute, propagated from <FormLabel required>. */
  required: true | undefined;
}

export interface FormControlProps {
  className?: string;
  children: ReactNode | ((field: FormControlFieldProps) => ReactNode);
}

export interface FormDescriptionProps extends ComponentProps<"p"> {
  children?: ReactNode;
}

export interface FormMessageProps extends ComponentProps<"p"> {
  children?: ReactNode;
  /**
   * Optional manual error override.
   */
  error?: ReactNode;
}

export interface FormErrorSummaryProps extends ComponentProps<"div"> {
  /** Summary heading; pass null to omit it. */
  heading?: ReactNode | null;
  /** Focus and scroll the field when its error is clicked (default: true). */
  scrollOnClick?: boolean;
}

export interface FormSubmitProps extends ButtonProps {
  children?: ReactNode;
  /**
   * Custom loading indicator when form is submitting.
   */
  loadingIndicator?: ReactNode;
}
