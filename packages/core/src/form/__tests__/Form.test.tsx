import { describe, expect, mock, test } from "bun:test";
import { useForm } from "@punctul/primitives/form";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Input } from "../../input";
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

  test("prevents native navigation and invokes onSubmit on a valid client submit", () => {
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
    fireEvent(form, submitEvent);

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
            <Input helperText="We never share it." placeholder="merged" />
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
});
