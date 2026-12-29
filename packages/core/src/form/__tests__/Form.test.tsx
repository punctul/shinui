import { describe, expect, mock, test } from "bun:test";
import { useForm } from "@punctul/primitives/form";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Input } from "../../input";
import { RadioGroup, RadioGroupItem } from "../../radio-group";
import { Select, SelectTrigger, SelectValue } from "../../select";
import {
  Form,
  FormControl,
  FormDescription,
  FormErrorSummary,
  FormField,
  FormLabel,
  FormMessage,
  FormSubmit,
} from "..";

describe("ShinUI Form Component Suite", () => {
  test("renders full compound form and automatically wires accessible attributes", () => {
    render(
      <Form data-testid="login-form">
        <FormField name="email">
          <FormLabel required>Email Address</FormLabel>
          <FormControl>
            <input type="email" placeholder="you@domain.com" />
          </FormControl>
          <FormDescription>We will never share your email.</FormDescription>
          <FormMessage />
        </FormField>
        <FormSubmit>Sign In</FormSubmit>
      </Form>,
    );

    const form = screen.getByTestId("login-form");
    expect(form).toBeDefined();

    const label = screen.getByText("Email Address");
    expect(label).toBeDefined();

    const input = screen.getByPlaceholderText("you@domain.com");
    expect(input).toBeDefined();
    expect(input.getAttribute("name")).toBe("email");
    expect(label.getAttribute("for")).toBe(input.getAttribute("id"));

    const description = screen.getByText("We will never share your email.");
    expect(description).toBeDefined();
    expect(input.getAttribute("aria-describedby")).toContain(description.getAttribute("id") ?? "");

    const submitBtn = screen.getByRole("button", { name: "Sign In" });
    expect(submitBtn).toBeDefined();
  });

  test("displays server errors passed via serverErrors prop (React 19 Server Actions integration)", () => {
    const serverErrors = {
      email: ["This email is already registered in our system"],
    };

    render(
      <Form serverErrors={serverErrors}>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input type="email" placeholder="you@domain.com" />
          </FormControl>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("you@domain.com");
    expect(input.getAttribute("aria-invalid")).toBe("true");

    const message = screen.getByRole("alert");
    expect(message.textContent).toBe("This email is already registered in our system");
    expect(input.getAttribute("aria-describedby")).toContain(message.getAttribute("id") ?? "");
  });

  test("suppresses native browser balloon tooltip on invalid and renders inline error", () => {
    const { container } = render(
      <Form>
        <FormField name="username">
          <FormLabel>Username</FormLabel>
          <FormControl>
            <input required placeholder="Enter username" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormSubmit>Submit</FormSubmit>
      </Form>,
    );

    const input = screen.getByPlaceholderText("Enter username");
    const invalidEvent = new Event("invalid", {
      bubbles: true,
      cancelable: true,
    });

    fireEvent(input, invalidEvent);

    // Verify default balloon was suppressed (defaultPrevented is true)
    expect(invalidEvent.defaultPrevented).toBe(true);

    // Verify inline error message is rendered
    const alertMsg = container.querySelector(".shin-form-message");
    expect(alertMsg).toBeDefined();
    expect(alertMsg?.textContent).toBe("This field is required");
  });

  test("supports render prop pattern in FormControl for explicit data flow (Rule 2.3)", () => {
    render(
      <Form>
        <FormField name="customField">
          <FormLabel>Custom Control</FormLabel>
          <FormControl>
            {({ id, name, isInvalid, "aria-describedby": describedBy }) => (
              <input
                id={id}
                name={name}
                data-testid="custom-input"
                aria-invalid={isInvalid ? "true" : undefined}
                aria-describedby={describedBy}
              />
            )}
          </FormControl>
          <FormDescription>Explicit render props flow.</FormDescription>
        </FormField>
      </Form>,
    );

    const customInput = screen.getByTestId("custom-input");
    expect(customInput.getAttribute("name")).toBe("customField");
    expect(customInput.getAttribute("id")).toBeDefined();
  });

  test("prevents native navigation and invokes onSubmit on a valid client submit", async () => {
    const onSubmit = mock();
    render(
      <Form onSubmit={onSubmit}>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input name="email" defaultValue="user@example.com" placeholder="email" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormSubmit>Send</FormSubmit>
      </Form>,
    );

    const form = document.querySelector("form") as HTMLFormElement;
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });
    await act(async () => {
      fireEvent(form, submitEvent);
    });

    // The default is prevented synchronously so the browser never navigates.
    expect(submitEvent.defaultPrevented).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("clears a previously shown error after a valid submit", () => {
    render(
      <Form>
        <FormField name="username">
          <FormLabel>Username</FormLabel>
          <FormControl>
            <input required placeholder="username" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    );

    const input = screen.getByPlaceholderText("username") as HTMLInputElement;

    fireEvent(input, new Event("invalid", { bubbles: true, cancelable: true }));
    expect(screen.getByRole("alert")).toBeDefined();

    fireEvent.change(input, { target: { value: "shin" } });
    const form = document.querySelector("form") as HTMLFormElement;
    fireEvent(form, new Event("submit", { bubbles: true, cancelable: true }));

    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("propagates required and description wiring to the control", () => {
    render(
      <Form>
        <FormField name="email">
          <FormLabel required>Email</FormLabel>
          <FormControl>
            <input placeholder="req-email" />
          </FormControl>
          <FormDescription>We never share it.</FormDescription>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("req-email");
    expect(input.getAttribute("aria-required")).toBe("true");

    const description = screen.getByText("We never share it.");
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
  });

  test("does not reference a description id when no FormDescription is rendered", () => {
    render(
      <Form>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input placeholder="no-desc" />
          </FormControl>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("no-desc");
    expect(input.getAttribute("aria-describedby") ?? "").not.toContain("-description");
  });

  test("merges the form error id with the control's own helper text", () => {
    render(
      <Form>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input required description="We never share it." placeholder="merged" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    );

    const input = screen.getByPlaceholderText("merged");
    fireEvent(input, new Event("invalid", { bubbles: true, cancelable: true }));

    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("-error");
    expect(describedBy).toContain("-helper");
  });

  test("does not re-render the form subtree when one field's error changes", () => {
    let subtreeRenders = 0;
    function Probe() {
      subtreeRenders += 1;
      return null;
    }

    render(
      <Form>
        <Probe />
        <FormField name="a">
          <FormLabel>A</FormLabel>
          <FormControl>
            <input required placeholder="only-a" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormField name="b">
          <FormLabel>B</FormLabel>
          <FormControl>
            <input required placeholder="only-b" />
          </FormControl>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const before = subtreeRenders;
    fireEvent(screen.getByPlaceholderText("only-a"), new Event("invalid", { bubbles: true }));

    // The error is shown, but the surrounding form subtree does not re-render —
    // only the affected field's own subscription updates.
    expect(screen.getByRole("alert")).toBeDefined();
    expect(subtreeRenders).toBe(before);
  });
});

describe("Form group and density wiring", () => {
  test("wires FormLabel, FormDescription, required, and errors to RadioGroup", () => {
    render(
      <Form serverErrors={{ plan: "Choose a plan" }}>
        <FormField name="plan">
          <FormLabel required>Plan</FormLabel>
          <FormControl>
            <RadioGroup>
              <RadioGroupItem value="free" label="Free" />
              <RadioGroupItem value="pro" label="Pro" />
            </RadioGroup>
          </FormControl>
          <FormDescription>Pick one option.</FormDescription>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const group = screen.getByRole("radiogroup", { name: /Plan/ });
    const label = document.querySelector(".shin-form-label") as HTMLElement;
    expect(group.getAttribute("aria-labelledby")).toBe(label.id);
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-required")).toBe("true");

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios.every((radio) => radio.required)).toBe(true);

    const describedBy = group.getAttribute("aria-describedby") ?? "";
    const description = screen.getByText("Pick one option.");
    const error = screen.getByText("Choose a plan");
    expect(describedBy).toContain(description.id);
    expect(describedBy).toContain(error.id);
  });

  test("wires FormLabel to Select triggers through FormControl", () => {
    render(
      <Form>
        <FormField name="role">
          <FormLabel required>Role</FormLabel>
          <FormControl>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Pick a role" />
              </SelectTrigger>
            </Select>
          </FormControl>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const trigger = screen.getByRole("combobox", { name: /Role/ });
    const label = document.querySelector(".shin-form-label") as HTMLElement;
    expect(trigger.getAttribute("aria-labelledby")).toBe(label.id);
    expect(trigger.getAttribute("aria-required")).toBe("true");
  });

  test("updates labelId and aria-labelledby when FormField name changes", () => {
    const { rerender } = render(
      <Form id="my-form">
        <FormField name="first">
          <FormLabel>Field</FormLabel>
          <FormControl>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Pick" />
              </SelectTrigger>
            </Select>
          </FormControl>
        </FormField>
      </Form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Field" });
    const label = document.querySelector(".shin-form-label") as HTMLElement;
    expect(label.id).toBe("my-form-first-label");
    expect(trigger.getAttribute("aria-labelledby")).toBe("my-form-first-label");

    rerender(
      <Form id="my-form">
        <FormField name="second">
          <FormLabel>Field</FormLabel>
          <FormControl>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Pick" />
              </SelectTrigger>
            </Select>
          </FormControl>
        </FormField>
      </Form>,
    );

    expect(label.id).toBe("my-form-second-label");
    expect(trigger.getAttribute("aria-labelledby")).toBe("my-form-second-label");
  });

  test("Form density scales spacing and FormSubmit inherits unless overridden", () => {
    render(
      <Form density="compact">
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input />
          </FormControl>
        </FormField>
        <FormSubmit>Send</FormSubmit>
        <FormSubmit density="compact">Compact</FormSubmit>
      </Form>,
    );

    const form = document.querySelector("form") as HTMLFormElement;
    expect(form.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("button", { name: "Send" }).getAttribute("data-density")).toBeNull();
    expect(screen.getByRole("button", { name: "Compact" }).getAttribute("data-density")).toBe(
      "compact",
    );
  });
});

describe("FormErrorSummary", () => {
  test("renders server errors and focuses the linked field", () => {
    render(
      <Form serverErrors={{ email: "Email is already in use" }}>
        <FormErrorSummary />
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input placeholder="summary-email" />
          </FormControl>
        </FormField>
      </Form>,
    );

    expect(screen.getByRole("alert")).toBeDefined();
    const input = screen.getByPlaceholderText("summary-email") as HTMLInputElement;
    const focusSpy = mock(() => {});
    input.focus = focusSpy;
    fireEvent.click(screen.getByRole("button", { name: "Email is already in use" }));
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  test("renders nothing without errors", () => {
    render(
      <Form>
        <FormErrorSummary />
      </Form>,
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("Form required propagation", () => {
  test("FormLabel required sets the native required attribute and aria-required", () => {
    render(
      <Form>
        <FormField name="required-field">
          <FormLabel required>Required</FormLabel>
          <FormControl>
            <input placeholder="required-input" />
          </FormControl>
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("required-input") as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-required")).toBe("true");
  });

  test("tracks async pending state, blocks re-entrant submits, and runs action alongside formInstance", async () => {
    let resolveSubmit!: () => void;
    const asyncSubmit = mock(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    render(
      <Form onSubmit={asyncSubmit}>
        <FormSubmit>Save</FormSubmit>
      </Form>,
    );

    const button = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    await act(async () => {
      fireEvent.submit(button.form!);
      fireEvent.submit(button.form!);
    });
    expect(asyncSubmit).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(true);

    expect(resolveSubmit).toBeDefined();
    resolveSubmit();
    await waitFor(() => expect(button.disabled).toBe(false), { timeout: 2000 });

    const actionCalls: string[] = [];
    function WithHook() {
      const form = useForm({ defaultValues: { email: "a@b.com" } });
      return (
        <Form
          form={form}
          action={async (fd) => {
            actionCalls.push(String(fd.get("email") ?? ""));
          }}
        >
          <input name="email" defaultValue="a@b.com" />
          <FormSubmit>Send</FormSubmit>
        </Form>
      );
    }

    render(<WithHook />);
    const hookBtn = screen.getByRole("button", { name: "Send" }) as HTMLButtonElement;
    await act(async () => {
      fireEvent.submit(hookBtn.form!);
    });
    expect(actionCalls).toEqual(["a@b.com"]);
  });

  test("reset with useForm does not recurse and restores defaultValues", () => {
    const onReset = mock();
    function WithHook() {
      const form = useForm({ defaultValues: { email: "a@b.com" } });
      return (
        <Form form={form} onReset={onReset}>
          <input {...form.register("email")} />
          <button type="button" onClick={() => form.reset()}>
            Reset
          </button>
        </Form>
      );
    }

    render(<WithHook />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "changed@b.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(input.value).toBe("a@b.com");
  });

  test("lets a native action submit once without preventDefault or manual submit", async () => {
    const { container } = render(
      <Form action="/api/login">
        <FormSubmit>Sign In</FormSubmit>
      </Form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    let nativeSubmits = 0;
    form.submit = () => {
      nativeSubmits += 1;
    };

    const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
    await act(async () => {
      fireEvent(form, submitEvent);
    });

    expect(submitEvent.defaultPrevented).toBe(false);
    expect(nativeSubmits).toBe(0);
  });

  test("prevents default and manually submits once when a native action has a schema", async () => {
    const schema = (values: Record<string, unknown>) =>
      values.email === "ok@b.com" ? {} : { email: "Bad email" };
    const { container } = render(
      <Form id="native-schema-form" action="/api/login" schema={schema}>
        <input name="email" defaultValue="ok@b.com" />
      </Form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    let nativeSubmits = 0;
    form.submit = () => {
      nativeSubmits += 1;
    };

    const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
    await act(async () => {
      fireEvent(form, submitEvent);
    });

    expect(submitEvent.defaultPrevented).toBe(true);
    expect(nativeSubmits).toBe(1);
  });

  test("keeps default description and message ids wired to the control", () => {
    render(
      <Form id="my-form" serverErrors={{ email: "Bad email" }}>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input placeholder="default-ids" />
          </FormControl>
          <FormDescription>Help</FormDescription>
          <FormMessage />
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("default-ids");
    expect(input.getAttribute("aria-describedby")).toContain("my-form-email-description");
    expect(input.getAttribute("aria-describedby")).toContain("my-form-email-error");
    expect(input.getAttribute("aria-errormessage")).toBe("my-form-email-error");
  });

  test("wires a custom FormDescription id into aria-describedby", () => {
    render(
      <Form id="my-form">
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input placeholder="custom-desc" />
          </FormControl>
          <FormDescription id="email-help">Help</FormDescription>
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("custom-desc");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("email-help");
    expect(describedBy).not.toContain("my-form-email-description");
    expect(screen.getByText("Help").id).toBe("email-help");
  });

  test("wires a custom FormMessage id into aria-describedby and aria-errormessage", () => {
    render(
      <Form id="my-form" serverErrors={{ email: "Bad email" }}>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input placeholder="custom-msg" />
          </FormControl>
          <FormMessage id="email-error" />
        </FormField>
      </Form>,
    );

    const input = screen.getByPlaceholderText("custom-msg");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("email-error");
    expect(describedBy).not.toContain("my-form-email-error");
    expect(input.getAttribute("aria-errormessage")).toBe("email-error");
    expect(screen.getByRole("alert").id).toBe("email-error");
  });

  test("defaults to noValidate when schema is set and calls native form.submit() when valid", async () => {
    const schema = (values: Record<string, unknown>) =>
      values.email === "ok@b.com" ? {} : { email: "Bad email" };
    const { container } = render(
      <Form action="/api/login" schema={schema}>
        <FormField name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <input name="email" required defaultValue="bad" placeholder="email" />
          </FormControl>
          <FormMessage />
        </FormField>
        <FormSubmit>Go</FormSubmit>
      </Form>,
    );

    const form = container.querySelector("form") as HTMLFormElement;
    expect(form.noValidate).toBe(true);

    let nativeSubmits = 0;
    form.submit = () => {
      nativeSubmits += 1;
    };

    await act(async () => {
      fireEvent.submit(form);
    });
    expect(nativeSubmits).toBe(0);
    expect(screen.getByRole("alert").textContent).toBe("Bad email");

    fireEvent.change(screen.getByPlaceholderText("email"), { target: { value: "ok@b.com" } });
    await act(async () => {
      fireEvent.submit(form);
    });
    expect(nativeSubmits).toBe(1);
  });

  test("programmatic form.reset(newValues) does not double-reset or lose new values", () => {
    const onReset = mock();
    let capturedForm: ReturnType<typeof useForm<{ email: string }>> | null = null;
    function Harness() {
      const form = useForm({ defaultValues: { email: "initial@a.com" } });
      capturedForm = form;
      return (
        <Form form={form} onReset={onReset}>
          <Input {...form.register("email")} placeholder="email" />
        </Form>
      );
    }

    const { container } = render(<Harness />);
    const input = screen.getByPlaceholderText("email") as HTMLInputElement;
    const formEl = container.querySelector("form")!;
    let nativeResets = 0;
    formEl.addEventListener("reset", () => {
      nativeResets += 1;
    });
    expect(input.value).toBe("initial@a.com");

    act(() => {
      capturedForm?.reset({ email: "new@b.com" });
    });
    expect(input.value).toBe("new@b.com");
    expect(nativeResets).toBe(1);
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
