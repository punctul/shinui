"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Input } from "@punctul/core/input";
import { useForm } from "@punctul/primitives/form";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface UseFormPlaygroundProps {
  mode: "onSubmit" | "onBlur" | "onChange";
  scrollOnError: boolean;
}

interface FormValues extends Record<string, unknown> {
  fullName: string;
  email: string;
}

function FormDemo({ mode, scrollOnError }: UseFormPlaygroundProps) {
  const { register, handleSubmit, errors, isSubmitting } = useForm<FormValues>({
    defaultValues: { fullName: "", email: "" },
    mode,
    scrollOnError,
  });

  const [submittedData, setSubmittedData] = useState<string | null>(null);

  const onSubmit = (values: FormValues) => {
    setSubmittedData(JSON.stringify(values, null, 2));
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-lg" noValidate>
        <div className="flex flex-col gap-xs">
          <label htmlFor="form-fullName" className="text-shin-sm font-semibold text-foreground">
            Full Name <span className="text-danger">*</span>
          </label>
          <Input
            {...register("fullName", { required: "Full name is required" })}
            placeholder="Jane Doe"
          />
          {errors.fullName && (
            <span className="text-shin-xs text-danger font-medium">{errors.fullName}</span>
          )}
        </div>

        <div className="flex flex-col gap-xs">
          <label htmlFor="form-email" className="text-shin-sm font-semibold text-foreground">
            Email Address <span className="text-danger">*</span>
          </label>
          <Input
            type="email"
            {...register("email", { required: "Email address is required" })}
            placeholder="jane@example.com"
          />
          {errors.email && (
            <span className="text-shin-xs text-danger font-medium">{errors.email}</span>
          )}
        </div>

        <div className="pt-2xs">
          <Button type="submit" variant="solid" disabled={isSubmitting} className="w-full">
            Submit Form
          </Button>
        </div>
      </form>

      {submittedData && (
        <div className="p-md rounded-lg bg-surface-secondary border border-border text-shin-sm">
          <div className="flex items-center justify-between mb-2xs">
            <span className="font-semibold text-foreground-muted">Submitted Values (Valid):</span>
            <Badge variant="soft" color="success" density="ultra">
              Success
            </Badge>
          </div>
          <pre className="font-mono text-primary text-shin-sm overflow-x-auto">{submittedData}</pre>
        </div>
      )}
    </>
  );
}

export const Playground = definePlayground<UseFormPlaygroundProps>({
  component: "useForm",
  inspectorTitle: "Hook Parameters",
  controls: {
    mode: {
      options: ["onSubmit", "onBlur", "onChange"],
      default: "onSubmit",
      description: "When field validation runs (onSubmit, onBlur, or onChange)",
    },
    scrollOnError: {
      default: true,
      description: "Auto-scroll and focus first invalid field on failure",
    },
  },
  snippet: (values) =>
    `import { useForm } from "@punctul/primitives/form";\n\nconst { register, handleSubmit, errors, isSubmitting } = useForm({\n  mode: "${values.mode}",\n  scrollOnError: ${values.scrollOnError},\n});\n\n<form onSubmit={handleSubmit(async (values) => {\n  console.log("Valid submitted values:", values);\n})}>\n  <input {...register("email", { required: true })} />\n  {errors.email && <span>{errors.email}</span>}\n  <button type="submit">Submit</button>\n</form>`,
  render: (values) => <FormDemo key={`${values.mode}-${values.scrollOnError}`} {...values} />,
});
