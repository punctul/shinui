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
import { NativeSelect } from "@punctul/core/select/native";
import { Switch } from "@punctul/core/switch";
import { Textarea } from "@punctul/core/textarea";
import type { StandardSchemaV1 } from "@punctul/primitives/form";
import { useEffect, useRef, useState } from "react";

const RESERVED_SLUGS = new Set(["admin", "api", "www", "app"]);
const ENVIRONMENTS = new Set(["development", "staging", "production"]);

const SETTINGS_SCHEMA: StandardSchemaV1<unknown, Record<string, unknown>> = {
  "~standard": {
    version: 1,
    vendor: "shinui-docs",
    validate: (value: unknown) => {
      const data = (value ?? {}) as Record<string, unknown>;
      const issues: { message: string; path: string[] }[] = [];
      const projectName = typeof data.projectName === "string" ? data.projectName.trim() : "";
      const slug = typeof data.slug === "string" ? data.slug.trim() : "";
      const environment = typeof data.environment === "string" ? data.environment : "";

      if (projectName.length < 3) {
        issues.push({
          message: "Project name must be at least 3 characters.",
          path: ["projectName"],
        });
      }

      if (RESERVED_SLUGS.has(slug)) {
        issues.push({
          message: `"${slug}" is reserved. Choose another workspace slug.`,
          path: ["slug"],
        });
      }

      if (!ENVIRONMENTS.has(environment)) {
        issues.push({ message: "Choose an environment.", path: ["environment"] });
      }

      return issues.length > 0 ? { issues } : { value: data };
    },
  },
};

const SETTINGS_MESSAGES = {
  valueMissing: "This field is required.",
  tooShort: "Project name must be at least 3 characters.",
  patternMismatch: "Use lowercase letters, numbers, and single hyphens.",
} as const;

/**
 * Client island for the settings form recipe: HTML5 constraints plus a small
 * Standard Schema pass, async-ish submit state, and an announced success alert.
 */
export function SettingsFormRecipe() {
  const [savedSummary, setSavedSummary] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleSubmit = async () => {
    // Read the form element through a ref: Form awaits validation before calling
    // onSubmit, so the synthetic event's currentTarget is already cleared.
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const projectName = String(data.get("projectName") ?? "").trim();
    const environment = String(data.get("environment") ?? "");
    const notifyOnFailure = data.get("notifyOnFailure") === "on";
    const releaseNotes = String(data.get("releaseNotes") ?? "").trim();

    setSavedSummary(null);

    await new Promise<void>((resolve) => {
      timerRef.current = setTimeout(resolve, 450);
    });
    timerRef.current = null;

    setSavedSummary(
      `${projectName} saved for the ${environment} environment${
        notifyOnFailure ? " with failure notifications on" : ""
      }${releaseNotes.length > 0 ? ` · ${releaseNotes.length} characters of release notes` : ""}.`,
    );
  };

  return (
    <Card density="compact">
      <CardContent className="space-y-lg">
        <Form
          ref={formRef}
          density="compact"
          schema={SETTINGS_SCHEMA}
          messages={SETTINGS_MESSAGES}
          onSubmit={handleSubmit}
        >
          <FormErrorSummary />

          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <FormField name="projectName">
              <FormLabel required>Project name</FormLabel>
              <FormControl>
                <Input
                  name="projectName"
                  placeholder="Shin Cloud"
                  defaultValue="Shin Cloud"
                  required
                  minLength={3}
                  autoComplete="organization"
                />
              </FormControl>
              <FormDescription>
                Shown in the workspace switcher and billing receipts.
              </FormDescription>
              <FormMessage />
            </FormField>

            <FormField name="slug">
              <FormLabel required>Workspace slug</FormLabel>
              <FormControl>
                <Input
                  name="slug"
                  placeholder="shin-cloud"
                  defaultValue="shin-cloud"
                  required
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </FormControl>
              <FormDescription>
                Lowercase letters, numbers, and single hyphens. Used in
                dashboard.shinui.dev/&lt;slug&gt;.
              </FormDescription>
              <FormMessage />
            </FormField>
          </div>

          <FormField name="environment">
            <FormLabel required>Environment</FormLabel>
            <FormControl>
              <NativeSelect name="environment" placeholder="Select an environment" required>
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
                <option value="preview" disabled>
                  Preview (requires an enterprise plan)
                </option>
              </NativeSelect>
            </FormControl>
            <FormDescription>
              Deploys and destructive actions target this environment only.
            </FormDescription>
            <FormMessage />
          </FormField>

          <FormField name="notifyOnFailure">
            <div className="flex items-center gap-sm">
              <FormControl>
                <Switch name="notifyOnFailure" defaultChecked />
              </FormControl>
              <FormLabel>Email me when a deployment fails</FormLabel>
            </div>
            <FormDescription>
              Sent to workspace admins within one minute of the failed rollout.
            </FormDescription>
          </FormField>

          <FormField name="releaseNotes">
            <FormLabel>Release notes</FormLabel>
            <FormControl>
              <Textarea
                name="releaseNotes"
                rows={3}
                maxLength={280}
                placeholder="Optional notes shown on the project overview"
              />
            </FormControl>
            <FormDescription>Optional. Up to 280 characters.</FormDescription>
            <FormMessage />
          </FormField>

          <div className="flex flex-wrap items-center gap-sm">
            <FormSubmit variant="solid" density="compact">
              Save settings
            </FormSubmit>
            <Button type="reset" variant="outline" density="compact">
              Reset
            </Button>
          </div>
        </Form>

        {savedSummary ? (
          <Alert variant="soft" color="success" live>
            <AlertTitle>Settings saved</AlertTitle>
            <AlertDescription>{savedSummary}</AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
