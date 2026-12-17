import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { CodeBlock } from "@punctul/core/codeblock";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { Heading, InlineCode, Text } from "@punctul/core/typography";

export function ValidationRecipes() {
  return (
    <section id="validation" className="mt-3xl mb-2xl scroll-mt-20">
      <div className="mb-2xl flex flex-col gap-sm">
        <Badge variant="soft" className="w-fit mb-sm">
          Validation Architecture & Recipes
        </Badge>
        <Heading level={2} className="mb-lg">
          Validation Architecture: Why ShinUI Skips Zod Clones
        </Heading>
        <Text variant="lead">
          Instead of re-inventing a heavy validation engine, ShinUI implements the{" "}
          <strong>
            Standard Schema V1 (<InlineCode>~standard</InlineCode>)
          </strong>{" "}
          specification and maximizes native Web Platform APIs. You can use any approach below with{" "}
          <strong>zero glue code (Zero Resolvers)</strong>:
        </Text>
      </div>

      <Tabs defaultValue="html5" variant="line" density="default">
        <TabsList>
          <TabsTrigger value="html5">1. Native HTML5 (0 KB JS)</TabsTrigger>
          <TabsTrigger value="valibot">2. Valibot (Recommended ~500B)</TabsTrigger>
          <TabsTrigger value="zod">3. Zod v3.24+ (Industry Standard)</TabsTrigger>
          <TabsTrigger value="server-action">4. React 19 Server Actions</TabsTrigger>
          <TabsTrigger value="custom-controls">5. Trigger & Choice Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="html5">
          <Alert variant="soft" color="accent" className="mb-xl">
            <AlertTitle>⚡ Web Platform-First Pillar (0 Dependencies)</AlertTitle>
            <AlertDescription>
              Maximizes browser native capabilities with <InlineCode>required</InlineCode>,{" "}
              <InlineCode>type=&quot;email&quot;</InlineCode>, <InlineCode>minLength</InlineCode>,
              and <InlineCode>pattern</InlineCode>. ShinUI automatically{" "}
              <strong>suppresses intrusive browser gray balloons</strong> and renders accessible
              inline error messages.
            </AlertDescription>
          </Alert>
          <CodeBlock
            language="tsx"
            filename="Native HTML5 Form Example"
            code={`import { Form, FormField, FormLabel, FormControl, FormMessage, FormSubmit } from "@punctul/core/form";
import { Input } from "@punctul/core/input";

export function Html5Form() {
  return (
    <Form
      onSubmit={(e) => {
        const formData = new FormData(e.currentTarget);
        console.log("Valid HTML5 Data:", Object.fromEntries(formData));
      }}
    >
      <FormField name="username">
        <FormLabel required>Username</FormLabel>
        <FormControl>
          <Input name="username" required minLength={3} placeholder="min 3 chars" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormField name="email">
        <FormLabel required>Email</FormLabel>
        <FormControl>
          <Input name="email" type="email" required placeholder="name@domain.com" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormSubmit>Submit Profile</FormSubmit>
    </Form>
  );
}`}
          />
        </TabsContent>

        <TabsContent value="valibot">
          <Alert variant="soft" color="accent" className="mb-xl">
            <AlertTitle>🌿 Valibot: Ultra-Lightweight Match for ShinUI</AlertTitle>
            <AlertDescription>
              Valibot is modular, tree-shakeable, and natively adheres to{" "}
              <strong>Standard Schema</strong>. Paired with ShinUI, you skip{" "}
              <InlineCode>@hookform/resolvers</InlineCode> entirely and keep the schema runtime
              small.
            </AlertDescription>
          </Alert>
          <CodeBlock language="bash" filename="Install Valibot" code="bun add valibot" />
          <CodeBlock
            language="tsx"
            filename="Integrate Valibot Standard Schema"
            code={`import * as v from "valibot";
import { Form, FormField, FormLabel, FormControl, FormMessage, FormSubmit } from "@punctul/core/form";
import { Input } from "@punctul/core/input";

// Define schema with Valibot (~standard supported natively)
const signupSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(3, "Full name must be at least 3 characters")),
  email: v.pipe(v.string(), v.email("Invalid email address")),
  password: v.pipe(v.string(), v.minLength(8, "Password must be at least 8 characters")),
});

export function ValibotForm() {
  return (
    <Form
      schema={signupSchema}
      onSubmit={(e) => {
        const data = Object.fromEntries(new FormData(e.currentTarget));
        console.log("Valibot Validated Data:", data);
      }}
    >
      <FormField name="fullName">
        <FormLabel required>Full Name</FormLabel>
        <FormControl>
          <Input placeholder="Jane Doe" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormField name="email">
        <FormLabel required>Email</FormLabel>
        <FormControl>
          <Input type="email" placeholder="user@example.com" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormSubmit>Sign Up</FormSubmit>
    </Form>
  );
}`}
          />
        </TabsContent>

        <TabsContent value="zod">
          <Alert variant="soft" color="accent" className="mb-xl">
            <AlertTitle>🛡️ Zod v3.24+: TypeScript Ecosystem Standard</AlertTitle>
            <AlertDescription>
              Starting in version 3.24, Zod natively implements <strong>Standard Schema</strong>.
              You can reuse existing schemas across your Next.js application without resolvers or
              transformation layers.
            </AlertDescription>
          </Alert>
          <CodeBlock language="bash" filename="Install Zod" code="bun add zod" />
          <CodeBlock
            language="tsx"
            filename="Integrate Zod Schema Directly"
            code={`import { z } from "zod";
import { Form, FormField, FormLabel, FormControl, FormMessage, FormSubmit } from "@punctul/core/form";
import { Input } from "@punctul/core/input";

const profileSchema = z.object({
  username: z.string().min(4, "Username must have at least 4 characters"),
  age: z.coerce.number().min(18, "Must be at least 18 years old"),
});

export function ZodForm() {
  return (
    <Form
      schema={profileSchema}
      onSubmit={(e) => {
        const data = Object.fromEntries(new FormData(e.currentTarget));
        console.log("Zod Validated Data:", data);
      }}
    >
      <FormField name="username">
        <FormLabel required>Username</FormLabel>
        <FormControl>
          <Input placeholder="shin_developer" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormField name="age">
        <FormLabel required>Age</FormLabel>
        <FormControl>
          <Input type="number" placeholder="24" />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormSubmit>Save Profile</FormSubmit>
    </Form>
  );
}`}
          />
        </TabsContent>

        <TabsContent value="server-action">
          <Alert variant="soft" color="accent" className="mb-xl">
            <AlertTitle>🚀 React 19 Server Actions & Progressive Enhancement</AlertTitle>
            <AlertDescription>
              Validates directly on the server (App Router / Server Actions). Server errors
              automatically map to each <InlineCode>FormField</InlineCode> through{" "}
              <InlineCode>serverErrors</InlineCode>. The <InlineCode>&lt;FormSubmit&gt;</InlineCode>{" "}
              button automatically displays a loading indicator via React 19&apos;s{" "}
              <InlineCode>useFormStatus()</InlineCode> hook.
            </AlertDescription>
          </Alert>
          <CodeBlock
            language="tsx"
            filename="React 19 Server Action with useActionState"
            code={`"use client";

import { useActionState } from "react";
import { Form, FormField, FormLabel, FormControl, FormMessage, FormSubmit } from "@punctul/core/form";
import { Input } from "@punctul/core/input";
import { registerUserAction } from "./actions"; // Server Action

export function ServerActionForm() {
  // React 19 standard: useActionState replaces deprecated useFormState
  const [state, formAction, isPending] = useActionState(registerUserAction, null);

  return (
    <Form
      action={formAction}
      serverErrors={state?.errors} // Automatically maps server errors to fields
    >
      <FormField name="email">
        <FormLabel required>Work Email</FormLabel>
        <FormControl>
          <Input name="email" type="email" required />
        </FormControl>
        <FormMessage /> {/* Renders: "Email already taken" from server */}
      </FormField>

      <FormField name="password">
        <FormLabel required>Password</FormLabel>
        <FormControl>
          <Input name="password" type="password" required />
        </FormControl>
        <FormMessage />
      </FormField>

      {/* useFormStatus automatically captures isPending to disable & spin */}
      <FormSubmit>Create Account</FormSubmit>
    </Form>
  );
}`}
          />
        </TabsContent>

        <TabsContent value="custom-controls">
          <Alert variant="soft" color="accent" className="mb-xl">
            <AlertTitle>🧩 Trigger & Choice Controls Compose Through FormField</AlertTitle>
            <AlertDescription>
              Select, Combobox, DatePicker, DateTimePicker, RadioGroup, Checkbox, Switch, and Slider
              get their label, description, error state, and native <InlineCode>name</InlineCode>{" "}
              from <InlineCode>FormField</InlineCode> + <InlineCode>FormControl</InlineCode>. Only{" "}
              <InlineCode>Input</InlineCode>, <InlineCode>Textarea</InlineCode>,{" "}
              <InlineCode>NativeSelect</InlineCode>, <InlineCode>NumberField</InlineCode>,{" "}
              <InlineCode>TimePicker</InlineCode>, and <InlineCode>OtpInput</InlineCode> also have
              built-in <InlineCode>label</InlineCode>/<InlineCode>error</InlineCode>/
              <InlineCode>helperText</InlineCode> props.
            </AlertDescription>
          </Alert>
          <CodeBlock
            language="tsx"
            filename="FormField with Select and RadioGroup"
            code={`import { Form, FormField, FormLabel, FormControl, FormDescription, FormMessage, FormSubmit } from "@punctul/core/form";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@punctul/core/select";
import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";

export function AccessForm() {
  return (
    <Form schema={accessSchema}>
      <FormField name="role">
        <FormLabel required>Role</FormLabel>
        <FormControl>
          <Select required>
            <SelectTrigger>
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="editor">Editor</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
        </FormControl>
        <FormDescription>The trigger inherits its accessible name from FormLabel.</FormDescription>
        <FormMessage />
      </FormField>

      <FormField name="plan">
        <FormLabel required>Plan</FormLabel>
        <FormControl>
          <RadioGroup required>
            <RadioGroupItem value="free" label="Free" />
            <RadioGroupItem value="pro" label="Pro" />
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormField>

      <FormSubmit>Save Access</FormSubmit>
    </Form>
  );
}`}
          />
        </TabsContent>
      </Tabs>

      {/* Architectural Comparison Table */}
      <div className="mt-3xl flex flex-col gap-lg">
        <Heading level={3} size="h3">
          📊 Architectural Comparison: ShinUI vs shadcn/ui vs Mantine
        </Heading>
        <Table density="default">
          <TableHeader>
            <TableRow>
              <TableHead>Technical Criteria</TableHead>
              <TableHead className="text-primary font-bold">⚡ ShinUI Form</TableHead>
              <TableHead>shadcn/ui (RHF + Zod)</TableHead>
              <TableHead>Mantine Form</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-semibold">External Dependencies</TableCell>
              <TableCell className="text-primary font-bold">0 KB (Zero External Libs)</TableCell>
              <TableCell className="text-foreground-muted">
                react-hook-form, @hookform/resolvers, zod
              </TableCell>
              <TableCell className="text-foreground-muted">@mantine/form</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-semibold">Standard Schema (~standard)</TableCell>
              <TableCell className="text-primary font-bold">
                ✅ Native Support (Zod, Valibot, ArkType)
              </TableCell>
              <TableCell className="text-foreground-muted">
                ❌ Requires @hookform/resolvers
              </TableCell>
              <TableCell className="text-foreground-muted">
                ❌ Requires manual zodResolver adapter
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-semibold">Keystroke Re-renders</TableCell>
              <TableCell className="text-primary font-bold">
                0 Re-renders (DOM-First Uncontrolled)
              </TableCell>
              <TableCell>Optimized (Uncontrolled ref)</TableCell>
              <TableCell className="text-danger">Re-renders entire component state</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-semibold">Browser Balloon Suppression</TableCell>
              <TableCell className="text-primary font-bold">
                ✅ Automatically suppressed & accessible inline render
              </TableCell>
              <TableCell className="text-foreground-muted">
                ⚠️ Disables HTML5 validation completely
              </TableCell>
              <TableCell className="text-foreground-muted">
                ⚠️ Bypasses HTML5 constraint validation
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-semibold">React 19 Server Actions</TableCell>
              <TableCell className="text-primary font-bold">
                ✅ useActionState & useFormStatus
              </TableCell>
              <TableCell className="text-foreground-muted">
                ⚠️ Requires custom startTransition glue code
              </TableCell>
              <TableCell className="text-foreground-muted">
                ⚠️ Manual client submission handling
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
