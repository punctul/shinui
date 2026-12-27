"use client";

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormErrorSummary,
  FormField,
  FormLabel,
  FormMessage,
  FormSubmit,
} from "@punctul/core/form";
import { Input } from "@punctul/core/input";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { InlineCode, Text } from "@punctul/core/typography";
import type { StandardSchemaV1 } from "@punctul/primitives/form";
import { type ReactNode, type SubmitEvent, useState } from "react";
import { PlaygroundLayout } from "@/components/playground/PlaygroundLayout";

// Standard Schema V1 Specification mock (compatible with Zod 3.24+ & Valibot 1.0+)
const signupSchema: StandardSchemaV1<unknown, Record<string, unknown>> = {
  "~standard": {
    version: 1,
    vendor: "shin-demo",
    validate: (value: unknown) => {
      const val = value as Record<string, string>;
      const issues = [];

      if (!val.fullName || val.fullName.trim().length < 3) {
        issues.push({
          message: "Full name must be at least 3 characters (Standard Schema)",
          path: ["fullName"],
        });
      }

      if (!val.email?.includes("@")) {
        issues.push({
          message: "Please enter a valid email address (Standard Schema)",
          path: ["email"],
        });
      }

      if (!val.password || val.password.length < 8) {
        issues.push({
          message: "Password must be at least 8 characters (Standard Schema)",
          path: ["password"],
        });
      }

      if (issues.length > 0) {
        return { issues };
      }
      return { value: val };
    },
  },
};

function InspectorField({
  name,
  hint,
  children,
}: {
  name: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-xs">
      <div className="flex items-center justify-between">
        <InlineCode className="font-semibold">{name}</InlineCode>
        <span className="text-shin-xs text-foreground-muted font-mono">{hint}</span>
      </div>
      <div className="mt-2xs">{children}</div>
    </div>
  );
}

export function FormPlayground() {
  const [mode, setMode] = useState<"schema" | "html5" | "server">("schema");
  const [density, setDensity] = useState<"compact" | "default" | "ultra">("default");
  const [scrollOnError, setScrollOnError] = useState(true);
  const [submittedData, setSubmittedData] = useState<Record<string, unknown> | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string[]> | undefined>(undefined);
  const [formKey, setFormKey] = useState(0);

  const handleReset = () => {
    setSubmittedData(null);
    setServerErrors(undefined);
    setFormKey((k) => k + 1);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, unknown> = {};
    for (const [key, val] of formData.entries()) {
      data[key] = val;
    }

    if (mode === "server") {
      // Simulate server-side validation error
      if (data.email === "admin@example.com" || String(data.email).startsWith("test")) {
        setServerErrors({
          email: ["This email is already in use (React 19 Server Action)"],
        });
        setSubmittedData(null);
        return;
      }
    }

    setServerErrors(undefined);
    setSubmittedData(data);
  };

  const preview = (
    <>
      <Form
        key={formKey}
        density={density}
        scrollOnError={scrollOnError}
        schema={mode === "schema" ? signupSchema : undefined}
        serverErrors={mode === "server" ? serverErrors : undefined}
        onSubmit={handleSubmit}
        messages={{
          valueMissing: "This field is required (HTML5 Constraint)",
          typeMismatch: "Please enter a valid email address (HTML5 Constraint)",
          tooShort: "Length is shorter than the minimum requirement (HTML5 Constraint)",
        }}
      >
        <FormErrorSummary />
        <FormField name="fullName">
          <FormLabel required>Full Name</FormLabel>
          <FormControl>
            <Input placeholder="Jane Doe" required minLength={3} />
          </FormControl>
          <FormDescription>Your legal full name as shown on official ID.</FormDescription>
          <FormMessage />
        </FormField>

        <FormField name="email">
          <FormLabel required>Email Address</FormLabel>
          <FormControl>
            <Input type="email" placeholder="jane@example.com" required />
          </FormControl>
          <FormDescription>
            We&apos;ll send your account activation link to this email.
          </FormDescription>
          <FormMessage />
        </FormField>

        <FormField name="password">
          <FormLabel required>Password</FormLabel>
          <FormControl>
            <Input type="password" placeholder="••••••••" required minLength={8} />
          </FormControl>
          <FormDescription>At least 8 characters with letters and numbers.</FormDescription>
          <FormMessage />
        </FormField>

        <div className="flex gap-md mt-sm">
          <FormSubmit variant="solid" density="compact">
            Create Account
          </FormSubmit>
          <Button variant="outline" density="compact" type="button" onClick={handleReset}>
            Reset
          </Button>
        </div>
      </Form>

      {submittedData && (
        <Alert variant="soft" color="info" className="mt-lg">
          <AlertTitle>Form submitted successfully</AlertTitle>
          <AlertDescription>
            <pre className="mt-xs mb-0 text-shin-sm bg-surface-secondary p-xs rounded-sm overflow-x-auto">
              {JSON.stringify(submittedData, null, 2)}
            </pre>
          </AlertDescription>
        </Alert>
      )}
    </>
  );

  const controls = (
    <div className="flex flex-col gap-md p-md">
      <InspectorField name="mode" hint="validation engine">
        <ToggleGroup
          type="single"
          variant="soft"
          indicator="sliding"
          density="compact"
          value={mode}
          onValueChange={(next) => {
            if (!next) return;
            setMode(next as typeof mode);
            handleReset();
          }}
          aria-label="Validation engine"
        >
          {["schema", "html5", "server"].map((option) => (
            <ToggleGroupItem key={option} value={option}>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </InspectorField>

      <InspectorField name="density" hint="field spacing">
        <ToggleGroup
          type="single"
          variant="soft"
          indicator="sliding"
          density="compact"
          value={density}
          onValueChange={(next) => {
            if (next) setDensity(next as typeof density);
          }}
          aria-label="Field spacing density"
        >
          {["compact", "default", "ultra"].map((option) => (
            <ToggleGroupItem key={option} value={option}>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </InspectorField>

      <InspectorField name="scrollOnError" hint="focus invalid">
        <ToggleGroup
          type="single"
          variant="soft"
          indicator="sliding"
          density="compact"
          value={scrollOnError ? "on" : "off"}
          onValueChange={(next) => {
            if (next) setScrollOnError(next === "on");
          }}
          aria-label="Scroll to first invalid field"
        >
          {["on", "off"].map((option) => (
            <ToggleGroupItem key={option} value={option}>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </InspectorField>

      <Card density="compact">
        <CardContent>
          <Text variant="muted">
            {mode === "schema" && (
              <span>
                <strong>Standard Schema (~standard):</strong> Client-side validation using any
                compliant schema (Zod/Valibot) without heavy client bundle overhead.
              </span>
            )}
            {mode === "html5" && (
              <span>
                <strong>HTML5 Native Constraints:</strong> Uses native{" "}
                <InlineCode>required</InlineCode>, <InlineCode>type=&quot;email&quot;</InlineCode>{" "}
                with ShinUI balloon suppression.
              </span>
            )}
            {mode === "server" && (
              <span>
                <strong>React 19 Server Action:</strong> Maps server validation errors via{" "}
                <InlineCode>serverErrors</InlineCode> (enter{" "}
                <InlineCode>admin@example.com</InlineCode> to simulate error).
              </span>
            )}
          </Text>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <PlaygroundLayout
      componentName="Form"
      preview={preview}
      controls={controls}
      codeSnippet={`<Form density="${density}" scrollOnError={${scrollOnError}} schema={mode === "schema" ? signupSchema : undefined} onSubmit={handleSubmit}>\n  <FormField name="email">\n    <FormLabel required>Email</FormLabel>\n    <FormControl>\n      <Input type="email" placeholder="you@domain.com" required />\n    </FormControl>\n    <FormDescription>Account verification email.</FormDescription>\n    <FormMessage />\n  </FormField>\n  <FormSubmit>Submit</FormSubmit>\n</Form>`}
      onReset={handleReset}
    />
  );
}
