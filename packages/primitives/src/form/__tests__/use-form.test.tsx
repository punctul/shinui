import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { type ChangeEvent, type FocusEvent, StrictMode, useState } from "react";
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

  test("reset keeps defaultValues for fields omitted from a partial override", () => {
    const { result } = renderHook(() =>
      useForm({
        defaultValues: { name: "Shin", count: 10 },
      }),
    );
    const nameInput = document.createElement("input");
    const countInput = document.createElement("input");
    act(() => {
      result.current.register("name").ref(nameInput);
      result.current.register("count").ref(countInput);
    });

    act(() => {
      result.current.setValue("name", "Edited");
    });
    act(() => {
      result.current.reset({ count: 5 });
    });

    expect(nameInput.value).toBe("Shin");
    expect(countInput.value).toBe("5");
    expect(result.current.getValues().name).toBe("Shin");
    expect(String(result.current.getValues().count)).toBe("5");

    act(() => {
      result.current.reset({});
    });
    expect(nameInput.value).toBe("Shin");
    expect(countInput.value).toBe("10");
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

  test("preserves registered fields under React StrictMode and handles choice groups", () => {
    let latestForm: ReturnType<typeof useForm<{ email: string; plan: string; tags: string[] }>>;
    function Demo() {
      const form = useForm({
        defaultValues: { email: "a@b.com", plan: "pro", tags: ["x"] },
      });
      latestForm = form;
      return (
        <form ref={form.formRef}>
          <input aria-label="email" {...form.register("email")} />
          <input aria-label="plan-free" type="radio" value="free" {...form.register("plan")} />
          <input aria-label="plan-pro" type="radio" value="pro" {...form.register("plan")} />
          <input aria-label="tag-x" type="checkbox" value="x" {...form.register("tags")} />
          <input aria-label="tag-y" type="checkbox" value="y" {...form.register("tags")} />
        </form>
      );
    }

    render(
      <StrictMode>
        <Demo />
      </StrictMode>,
    );

    const email = screen.getByLabelText("email") as HTMLInputElement;
    const planPro = screen.getByLabelText("plan-pro") as HTMLInputElement;
    const tagX = screen.getByLabelText("tag-x") as HTMLInputElement;
    const tagY = screen.getByLabelText("tag-y") as HTMLInputElement;
    expect(email.value).toBe("a@b.com");
    expect(planPro.checked).toBe(true);
    expect(tagX.checked).toBe(true);
    expect(tagY.checked).toBe(false);

    act(() => {
      latestForm!.setValue("email", "next@b.com");
      latestForm!.setValue("plan", "");
    });
    expect(email.value).toBe("next@b.com");
    expect(planPro.checked).toBe(false);
    expect(latestForm!.getValues().plan).toBe("");
  });

  test("does not block submit on a disabled field with a failing custom validate", async () => {
    const { result } = renderHook(() => useForm({ defaultValues: { email: "" } }));
    const input = document.createElement("input");
    input.disabled = true;

    act(() => {
      result.current
        .register("email", {
          validate: (value) => (value ? undefined : "Email is required"),
        })
        .ref(input);
    });

    let submitted = false;
    await act(async () => {
      await result.current.handleSubmit(() => {
        submitted = true;
      })();
    });

    expect(submitted).toBe(true);
    expect(result.current.errors.email).toBeUndefined();
  });

  test("surfaces a rejecting schema through the invalid submit path", async () => {
    const { result } = renderHook(() =>
      useForm({ schema: () => Promise.reject(new Error("Schema crashed")) }),
    );

    let invalidErrors: Record<string, string> | undefined;
    let validCalls = 0;
    await act(async () => {
      await result.current.handleSubmit(
        () => {
          validCalls += 1;
        },
        (errors) => {
          invalidErrors = errors;
        },
      )();
    });

    expect(validCalls).toBe(0);
    expect(invalidErrors?._form).toBe("Schema crashed");
    expect(result.current.errors._form).toBe("Schema crashed");
    expect(result.current.isValid).toBe(false);
    expect(result.current.isSubmitting).toBe(false);
  });

  test("catches async schema rejections in validateField without unhandled rejection", async () => {
    const schema = () => Promise.reject(new Error("Network down"));
    const { result } = renderHook(() => useForm({ schema, mode: "onBlur" }));

    await act(async () => {
      result.current.register("email").onBlur({} as FocusEvent<HTMLElement>);
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(result.current.errors.email).toBe("Network down");
  });

  test("passes the selected group value to register({ validate }) for radio, checkbox group, and select multiple", async () => {
    const seen: Record<string, unknown> = {};
    function Demo() {
      const form = useForm();
      return (
        <form ref={form.formRef}>
          <input
            aria-label="plan-a"
            type="radio"
            value="a"
            defaultChecked
            {...form.register("plan", {
              validate: (v) => {
                seen.plan = v;
                return v === "a" || "Must choose a";
              },
            })}
          />
          <input
            aria-label="plan-b"
            type="radio"
            value="b"
            {...form.register("plan", {
              validate: (v) => {
                seen.plan = v;
                return v === "a" || "Must choose a";
              },
            })}
          />
          <input
            aria-label="tag-x"
            type="checkbox"
            value="x"
            defaultChecked
            {...form.register("tags", {
              validate: (v) => {
                seen.tags = v;
                return Array.isArray(v) && v.length > 0 ? true : "Pick a tag";
              },
            })}
          />
          <input
            aria-label="tag-y"
            type="checkbox"
            value="y"
            {...form.register("tags", {
              validate: (v) => {
                seen.tags = v;
                return Array.isArray(v) && v.length > 0 ? true : "Pick a tag";
              },
            })}
          />
          <select
            aria-label="roles"
            multiple
            defaultValue={["admin", "editor"]}
            {...form.register("roles", {
              validate: (v) => {
                seen.roles = v;
                return Array.isArray(v) && v.length === 2 ? true : "Pick two";
              },
            })}
          >
            <option value="admin">admin</option>
            <option value="editor">editor</option>
            <option value="viewer">viewer</option>
          </select>
          <button type="button" onClick={() => void form.handleSubmit()()}>
            Check
          </button>
        </form>
      );
    }

    render(<Demo />);
    await act(async () => {
      fireEvent.click(screen.getByText("Check"));
    });

    expect(seen.plan).toBe("a");
    expect(seen.tags).toEqual(["x"]);
    expect(seen.roles).toEqual(["admin", "editor"]);
  });

  test("reset updates a controlled radio group", () => {
    function Demo() {
      const [plan, setPlan] = useState("free");
      const form = useForm({ defaultValues: { plan: "free" } });
      const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setPlan(event.target.checked ? event.target.value : "");
      };
      return (
        <form ref={form.formRef}>
          <input
            {...form.register("plan")}
            aria-label="plan-free"
            type="radio"
            value="free"
            checked={plan === "free"}
            onChange={handleChange}
          />
          <input
            {...form.register("plan")}
            aria-label="plan-pro"
            type="radio"
            value="pro"
            checked={plan === "pro"}
            onChange={handleChange}
          />
          <span data-testid="plan-state">{plan}</span>
          <button type="button" onClick={() => form.reset()}>
            reset
          </button>
        </form>
      );
    }

    render(<Demo />);
    const planFree = screen.getByLabelText("plan-free") as HTMLInputElement;
    const planPro = screen.getByLabelText("plan-pro") as HTMLInputElement;
    fireEvent.click(planPro);
    expect(planPro.checked).toBe(true);
    expect(screen.getByTestId("plan-state").textContent).toBe("pro");

    fireEvent.click(screen.getByText("reset"));
    expect(planFree.checked).toBe(true);
    expect(planPro.checked).toBe(false);
    expect(screen.getByTestId("plan-state").textContent).toBe("free");
  });

  test("setValue clears a controlled radio group", () => {
    let latestForm: ReturnType<typeof useForm<{ plan: string }>>;
    function Demo() {
      const [plan, setPlan] = useState("pro");
      const form = useForm({ defaultValues: { plan: "pro" } });
      latestForm = form;
      const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setPlan(event.target.checked ? event.target.value : "");
      };
      return (
        <form ref={form.formRef}>
          <input
            {...form.register("plan")}
            aria-label="plan-free"
            type="radio"
            value="free"
            checked={plan === "free"}
            onChange={handleChange}
          />
          <input
            {...form.register("plan")}
            aria-label="plan-pro"
            type="radio"
            value="pro"
            checked={plan === "pro"}
            onChange={handleChange}
          />
          <span data-testid="plan-state">{plan}</span>
        </form>
      );
    }

    render(<Demo />);
    const planFree = screen.getByLabelText("plan-free") as HTMLInputElement;
    const planPro = screen.getByLabelText("plan-pro") as HTMLInputElement;
    expect(planPro.checked).toBe(true);

    act(() => {
      latestForm!.setValue("plan", "");
    });

    expect(planFree.checked).toBe(false);
    expect(planPro.checked).toBe(false);
    expect(screen.getByTestId("plan-state").textContent).toBe("");
    expect(latestForm!.getValues().plan).toBe("");
  });

  test("reset and setValue update a controlled checkbox", () => {
    let latestForm: ReturnType<typeof useForm<{ agree: boolean }>>;
    function Demo() {
      const [agree, setAgree] = useState(false);
      const form = useForm({ defaultValues: { agree: false } });
      latestForm = form;
      return (
        <form ref={form.formRef}>
          <input
            {...form.register("agree")}
            aria-label="agree"
            type="checkbox"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
          />
          <span data-testid="agree-state">{String(agree)}</span>
          <button type="button" onClick={() => form.reset()}>
            reset
          </button>
        </form>
      );
    }

    render(<Demo />);
    const agree = screen.getByLabelText("agree") as HTMLInputElement;
    fireEvent.click(agree);
    expect(agree.checked).toBe(true);
    expect(screen.getByTestId("agree-state").textContent).toBe("true");

    fireEvent.click(screen.getByText("reset"));
    expect(agree.checked).toBe(false);
    expect(screen.getByTestId("agree-state").textContent).toBe("false");

    act(() => {
      latestForm!.setValue("agree", true);
    });
    expect(agree.checked).toBe(true);
    expect(screen.getByTestId("agree-state").textContent).toBe("true");

    act(() => {
      latestForm!.setValue("agree", false);
    });
    expect(agree.checked).toBe(false);
    expect(screen.getByTestId("agree-state").textContent).toBe("false");
  });

  test("reset updates a controlled checkbox group", () => {
    function Demo() {
      const [tags, setTags] = useState<string[]>(["x"]);
      const form = useForm({ defaultValues: { tags: ["x"] } });
      const toggle = (value: string, checked: boolean) => {
        setTags((prev) => (checked ? [...prev, value] : prev.filter((v) => v !== value)));
      };
      return (
        <form ref={form.formRef}>
          <input
            {...form.register("tags")}
            aria-label="tag-x"
            type="checkbox"
            value="x"
            checked={tags.includes("x")}
            onChange={(event) => toggle("x", event.target.checked)}
          />
          <input
            {...form.register("tags")}
            aria-label="tag-y"
            type="checkbox"
            value="y"
            checked={tags.includes("y")}
            onChange={(event) => toggle("y", event.target.checked)}
          />
          <span data-testid="tags-state">{tags.join(",")}</span>
          <button type="button" onClick={() => form.reset()}>
            reset
          </button>
        </form>
      );
    }

    render(<Demo />);
    const tagX = screen.getByLabelText("tag-x") as HTMLInputElement;
    const tagY = screen.getByLabelText("tag-y") as HTMLInputElement;
    fireEvent.click(tagY);
    fireEvent.click(tagX);
    expect(tagX.checked).toBe(false);
    expect(tagY.checked).toBe(true);
    expect(screen.getByTestId("tags-state").textContent).toBe("y");

    fireEvent.click(screen.getByText("reset"));
    expect(tagX.checked).toBe(true);
    expect(tagY.checked).toBe(false);
    expect(screen.getByTestId("tags-state").textContent).toBe("x");
  });

  test("reset clears a controlled input missing from defaultValues", () => {
    function Demo() {
      const [name, setName] = useState("");
      const [tick, setTick] = useState(0);
      const form = useForm();
      return (
        <form ref={form.formRef}>
          <input
            {...form.register("name")}
            aria-label="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <span data-testid="name-state">{name}</span>
          <span data-testid="tick">{tick}</span>
          <button type="button" onClick={() => form.reset()}>
            reset
          </button>
          <button type="button" onClick={() => setTick((value) => value + 1)}>
            rerender
          </button>
        </form>
      );
    }

    render(<Demo />);
    const input = screen.getByLabelText("name") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "typed" } });
    expect(input.value).toBe("typed");

    fireEvent.click(screen.getByText("reset"));
    fireEvent.click(screen.getByText("rerender"));
    expect(input.value).toBe("");
    expect(screen.getByTestId("name-state").textContent).toBe("");
  });

  test("revalidates when values change during async submit validation", async () => {
    let calls = 0;
    let releaseFirst: ((errors: Record<string, string>) => void) | undefined;
    const validator = (values: Record<string, unknown>) => {
      calls += 1;
      if (calls === 1) {
        return new Promise<Record<string, string>>((resolve) => {
          releaseFirst = resolve;
        });
      }
      return values.name === "fresh" ? {} : { name: "Invalid name" };
    };

    const { result } = renderHook(() => useForm<{ name: string }>({ schema: validator }));
    const input = document.createElement("input");
    input.value = "stale";
    act(() => {
      result.current.register("name").ref(input);
    });

    let submitted: Record<string, unknown> | undefined;
    let invalidCalls = 0;
    const submit = result.current.handleSubmit(
      (values) => {
        submitted = values;
      },
      () => {
        invalidCalls += 1;
      },
    );

    await act(async () => {
      void submit();
    });
    if (releaseFirst === undefined) throw new Error("validator never started");

    act(() => {
      input.value = "fresh";
    });
    await act(async () => {
      releaseFirst?.({ name: "Invalid name" });
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(invalidCalls).toBe(0);
    expect(result.current.errors.name).toBeUndefined();
    expect(submitted?.name).toBe("fresh");
    expect(result.current.isSubmitting).toBe(false);
  });

  test("discards submit results when values keep changing through the retry bound", async () => {
    let release: ((errors: Record<string, string>) => void) | undefined;
    const validator = () =>
      new Promise<Record<string, string>>((resolve) => {
        release = resolve;
      });

    const { result } = renderHook(() => useForm<{ name: string }>({ schema: validator }));
    const input = document.createElement("input");
    input.value = "v0";
    act(() => {
      result.current.register("name").ref(input);
    });

    let validCalls = 0;
    let invalidCalls = 0;
    const submit = result.current.handleSubmit(
      () => {
        validCalls += 1;
      },
      () => {
        invalidCalls += 1;
      },
    );

    await act(async () => {
      void submit();
    });
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      if (release === undefined) throw new Error("validator never started");
      const nextRelease = release;
      release = undefined;
      act(() => {
        input.value = `v${attempt}`;
      });
      await act(async () => {
        nextRelease({});
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    }

    expect(validCalls).toBe(0);
    expect(invalidCalls).toBe(0);
    expect(result.current.isSubmitting).toBe(false);
  });
});
