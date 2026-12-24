import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { type ChangeEvent, type FocusEvent, useState } from "react";
import { getConstraintErrorMessage, useForm } from "..";
import { DEFAULT_CONSTRAINT_MESSAGES } from "../constraint-validation";
import { isStandardSchema } from "../standard-schema";
import type { StandardSchemaV1 } from "../types";

describe("useForm & Form Primitives", () => {
  test("initializes with default values and manages register props", () => {
    const { result } = renderHook(() =>
      useForm({
        defaultValues: { username: "shin_admin", active: true },
      }),
    );

    expect(result.current.getValues()).toEqual({
      username: "shin_admin",
      active: true,
    });
    // Validity is unknown until the first submit validation.
    expect(result.current.isValid).toBeUndefined();
    expect(result.current.isSubmitting).toBe(false);

    const reg = result.current.register("username", { required: true });
    expect(reg.name).toBe("username");
    expect(reg.required).toBe(true);
  });

  test("applies defaultValues to a registered checkbox", () => {
    const { result } = renderHook(() =>
      useForm({
        defaultValues: { agree: true },
      }),
    );

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    act(() => {
      result.current.register("agree").ref(checkbox);
    });

    expect(checkbox.checked).toBe(true);
    expect(result.current.getValues().agree).toBe(true);
  });

  test("keeps the field ref stable across error-state changes", () => {
    const { result } = renderHook(() => useForm());

    const firstRef = result.current.register("email").ref;

    act(() => {
      result.current.setFieldError("email", "Required");
    });

    const secondRef = result.current.register("email").ref;
    // A changing ref would detach/re-attach and re-apply defaults over user input.
    expect(secondRef).toBe(firstRef);
  });

  test("ignores re-entrant submits while one is in flight", async () => {
    const { result } = renderHook(() => useForm());

    let validCalls = 0;
    let resolveValid: (() => void) | undefined;
    const onValid = () => {
      validCalls += 1;
      return new Promise<void>((resolve) => {
        resolveValid = resolve;
      });
    };

    const submit = result.current.handleSubmit(onValid);

    await act(async () => {
      void submit();
      void submit();
    });

    expect(validCalls).toBe(1);

    if (resolveValid === undefined) throw new Error("submit never started");
    await act(async () => {
      resolveValid?.();
    });
  });

  test("validates with a custom validator function", async () => {
    const validator = (values: Record<string, unknown>) => {
      const errs: Record<string, string> = {};
      if (!values.email || typeof values.email !== "string" || !values.email.includes("@")) {
        errs.email = "Invalid email format";
      }
      return errs;
    };

    const { result } = renderHook(() =>
      useForm({
        defaultValues: { email: "invalid-email" },
        schema: validator,
      }),
    );

    let submitted = false;
    let failedErrors: Record<string, string> | undefined;

    await act(async () => {
      await result.current.handleSubmit(
        () => {
          submitted = true;
        },
        (errs) => {
          failedErrors = errs;
        },
      )();
    });

    expect(submitted).toBe(false);
    expect(failedErrors?.email).toBe("Invalid email format");
    expect(result.current.errors.email).toBe("Invalid email format");
    expect(result.current.isValid).toBe(false);
  });

  test("a stale schema result cannot clear a newer constraint error", async () => {
    let release: ((errors: Record<string, string>) => void) | undefined;
    const validator = () =>
      new Promise<Record<string, string>>((resolve) => {
        release = resolve;
      });

    const { result } = renderHook(() => useForm({ schema: validator, mode: "onChange" }));

    const input = document.createElement("input");
    input.required = true;
    input.value = "first";
    act(() => {
      result.current.register("email").ref(input);
      result.current.register("email").onChange({} as ChangeEvent<HTMLElement>);
    });

    // Clearing the required field sets a constraint error while the schema
    // promise from the previous value is still in flight.
    act(() => {
      input.value = "";
      result.current.register("email").onChange({} as ChangeEvent<HTMLElement>);
    });
    expect(result.current.errors.email).toBe(DEFAULT_CONSTRAINT_MESSAGES.valueMissing);

    if (release === undefined) throw new Error("validator never started");
    await act(async () => {
      release?.({});
      await Promise.resolve();
    });

    expect(result.current.errors.email).toBe(DEFAULT_CONSTRAINT_MESSAGES.valueMissing);
  });

  test("validates with Standard Schema V1 (~standard spec)", async () => {
    // Mock a Standard Schema V1 compliant object (e.g. Zod / Valibot)
    const mockStandardSchema: StandardSchemaV1<{ age: number }, { age: number }> = {
      "~standard": {
        version: 1,
        vendor: "shin-test",
        validate: (value: unknown) => {
          const val = value as { age?: number };
          if (!val.age || val.age < 18) {
            return {
              issues: [
                {
                  message: "Must be 18 or older",
                  path: ["age"],
                },
              ],
            };
          }
          return {
            value: { age: val.age },
          };
        },
      },
    };

    expect(isStandardSchema(mockStandardSchema)).toBe(true);

    const { result } = renderHook(() =>
      useForm<{ age: number }>({
        defaultValues: { age: 16 },
        schema: mockStandardSchema,
      }),
    );

    let onValidCalled = false;
    await act(async () => {
      await result.current.handleSubmit(() => {
        onValidCalled = true;
      })();
    });

    expect(onValidCalled).toBe(false);
    expect(result.current.errors.age).toBe("Must be 18 or older");

    // Clear error & set valid value
    act(() => {
      result.current.clearFieldError("age");
      result.current.setValue("age", 21);
    });

    expect(result.current.errors.age).toBeUndefined();
  });

  test("generates proper HTML5 constraint error messages", () => {
    const input = document.createElement("input");
    input.required = true;
    input.value = "";

    const msg = getConstraintErrorMessage(input);
    expect(msg).toBe(DEFAULT_CONSTRAINT_MESSAGES.valueMissing);

    const customMsg = getConstraintErrorMessage(input, {
      valueMissing: "This field is required",
    });
    expect(customMsg).toBe("This field is required");
  });

  test("handles reset cleanly", () => {
    const { result } = renderHook(() =>
      useForm({
        defaultValues: { count: 10 },
      }),
    );

    act(() => {
      result.current.setFieldError("count", "Too high");
    });
    expect(result.current.errors.count).toBe("Too high");

    act(() => {
      result.current.reset({ count: 5 });
    });
    expect(result.current.errors).toEqual({});
    // A reset returns the form to the unknown (unvalidated) state.
    expect(result.current.isValid).toBeUndefined();
  });

  test("reset does not mark fields dirty", () => {
    const { result } = renderHook(() => useForm({ defaultValues: { count: 10 } }));

    const input = document.createElement("input");
    act(() => {
      result.current.register("count").ref(input);
    });

    act(() => {
      result.current.setValue("count", 99);
    });
    expect(result.current.dirty.count).toBe(true);

    act(() => {
      result.current.reset({ count: 5 });
    });

    expect(result.current.dirty).toEqual({});
    expect(input.value).toBe("5");
  });

  test("removes unmounted fields from the registry", () => {
    const { result } = renderHook(() => useForm());

    const input = document.createElement("input");
    input.value = "x";
    act(() => {
      result.current.register("temp").ref(input);
    });
    expect(result.current.getValues().temp).toBe("x");

    act(() => {
      result.current.register("temp").ref(null);
    });
    expect(result.current.getValues().temp).toBeUndefined();
  });

  test("reports unknown validity until the first submit, then reflects validation", async () => {
    const { result } = renderHook(() => useForm({ defaultValues: { name: "Shin" } }));

    expect(result.current.isValid).toBeUndefined();

    await act(async () => {
      await result.current.handleSubmit()();
    });

    expect(result.current.isValid).toBe(true);
  });

  test("sanitizes schema-path field ids for DOM safety", () => {
    const { result } = renderHook(() => useForm());
    const field = result.current.register("user.name");

    expect(field.id).toMatch(/^shin-field-[a-zA-Z0-9_-]+$/);
    expect(field.id).not.toContain(".");
  });

  test("reset invalidates an in-flight field validation", async () => {
    let release: ((errors: Record<string, string>) => void) | undefined;
    const validator = () =>
      new Promise<Record<string, string>>((resolve) => {
        release = resolve;
      });

    const { result } = renderHook(() => useForm({ schema: validator, mode: "onBlur" }));

    const input = document.createElement("input");
    input.value = "stale";
    act(() => {
      result.current.register("name").ref(input);
    });

    await act(async () => {
      result.current.register("name").onBlur({} as FocusEvent<HTMLElement>);
    });

    act(() => {
      result.current.reset();
    });

    if (release === undefined) throw new Error("validator never started");
    await act(async () => {
      release?.({ name: "Stale error" });
      await Promise.resolve();
    });

    expect(result.current.errors.name).toBeUndefined();
  });

  test("drops an in-flight submit after reset", async () => {
    let release: ((errors: Record<string, string>) => void) | undefined;
    const validator = () =>
      new Promise<Record<string, string>>((resolve) => {
        release = resolve;
      });

    const { result } = renderHook(() => useForm({ schema: validator }));

    let submitted = false;
    const submit = result.current.handleSubmit(() => {
      submitted = true;
    });

    await act(async () => {
      void submit();
    });

    act(() => {
      result.current.reset();
    });

    if (release === undefined) throw new Error("submit never started");
    await act(async () => {
      release?.({});
      await Promise.resolve();
    });

    expect(submitted).toBe(false);
    expect(result.current.isValid).toBeUndefined();
  });

  test("applies defaultValues to a select", () => {
    const { result } = renderHook(() => useForm({ defaultValues: { country: "vn" } }));

    const select = document.createElement("select");
    for (const value of ["us", "vn"]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.append(option);
    }

    act(() => {
      result.current.register("country").ref(select);
    });

    expect(select.value).toBe("vn");
    expect(result.current.getValues().country).toBe("vn");
  });

  test("setValue checks the matching radio in a group", () => {
    const { result } = renderHook(() => useForm({ defaultValues: { plan: "free" } }));
    const form = document.createElement("form");
    const radios = ["free", "pro"].map((value) => {
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "plan";
      radio.value = value;
      form.append(radio);
      return radio;
    });
    document.body.append(form);

    act(() => {
      result.current.formRef.current = form;
      for (const radio of radios) result.current.register("plan").ref(radio);
      result.current.setValue("plan", "pro");
    });

    expect(radios[1]?.checked).toBe(true);
    expect(result.current.getValues().plan).toBe("pro");
    form.remove();
  });

  test("uses a field's custom required message for onBlur and revalidation too", async () => {
    const { result } = renderHook(() => useForm({ mode: "onBlur" }));

    const input = document.createElement("input");
    input.required = true;
    input.value = "";
    act(() => {
      result.current.register("fullName", { required: "Full name is required" }).ref(input);
    });

    await act(async () => {
      result.current
        .register("fullName", { required: "Full name is required" })
        .onBlur({} as FocusEvent<HTMLElement>);
    });

    expect(result.current.errors.fullName).toBe("Full name is required");
  });

  test("reset updates a controlled input", () => {
    function Demo() {
      const [value, setValue] = useState("typed");
      const form = useForm({ defaultValues: { name: "Shin" } });
      return (
        <form ref={form.formRef}>
          <input
            aria-label="name"
            {...form.register("name")}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <button type="button" onClick={() => form.reset()}>
            reset
          </button>
        </form>
      );
    }

    render(<Demo />);
    const input = screen.getByLabelText("name") as HTMLInputElement;
    expect(input.value).toBe("typed");

    fireEvent.click(screen.getByText("reset"));

    expect(input.value).toBe("Shin");
  });
});
