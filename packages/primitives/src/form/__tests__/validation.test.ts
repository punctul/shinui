import { describe, expect, test } from "bun:test";
import { collectConstraintErrors, collectFormErrors } from "../collect-form-errors";
import { findFirstInvalidElement, getConstraintErrorMessage } from "../constraint-validation";
import { readFormValues } from "../read-form-values";

function makeForm() {
  const form = document.createElement("form");
  form.innerHTML = `
    <input name="email" type="email" value="not-an-email" required />
    <input name="age" type="number" value="42" />
    <input name="accepted" type="checkbox" checked />
    <input name="tags" type="checkbox" value="a" checked />
    <input name="tags" type="checkbox" value="b" />
    <textarea name="bio">Hello</textarea>
    <select name="role"><option value="dev" selected>Developer</option></select>
    <select name="multi" multiple><option value="x" selected>x</option><option value="y">y</option></select>
  `;
  document.body.append(form);
  return form;
}

describe("readFormValues", () => {
  test("coerces native controls to typed values", () => {
    const form = makeForm();
    const values = readFormValues(form);

    expect(values.email).toBe("not-an-email");
    expect(values.age).toBe(42);
    expect(values.accepted).toBe(true);
    expect(values.tags).toEqual(["a"]);
    expect(values.bio).toBe("Hello");
    expect(values.role).toBe("dev");
    expect(values.multi).toEqual(["x"]);

    form.remove();
  });

  test("overlays registered custom controls", () => {
    const form = makeForm();
    const hidden = document.createElement("input");
    hidden.name = "custom";
    hidden.value = "overlay-value";

    const values = readFormValues(form, [{ name: "custom", element: hidden }]);
    expect(values.custom).toBe("overlay-value");

    form.remove();
  });

  test("reads a grouped overlay checkbox as an array, mirroring the native path", () => {
    const form = document.createElement("form");
    document.body.append(form);

    const first = document.createElement("input");
    first.type = "checkbox";
    first.value = "a";
    first.checked = true;
    const second = document.createElement("input");
    second.type = "checkbox";
    second.value = "b";
    second.checked = false;
    const single = document.createElement("input");
    single.type = "checkbox";
    single.checked = true;

    const values = readFormValues(form, [
      { name: "tags", element: first },
      { name: "tags", element: second },
      { name: "accepted", element: single },
    ]);

    expect(values.tags).toEqual(["a"]);
    expect(values.accepted).toBe(true);

    form.remove();
  });

  test("aggregates marked multi-value controls into an array even with one value", () => {
    const form = document.createElement("form");
    const first = document.createElement("input");
    first.type = "hidden";
    first.name = "frameworks";
    first.value = "react";
    first.setAttribute("data-shin-value-type", "array");
    form.append(first);
    document.body.append(form);

    expect(readFormValues(form).frameworks).toEqual(["react"]);

    const second = document.createElement("input");
    second.type = "hidden";
    second.name = "frameworks";
    second.value = "vue";
    second.setAttribute("data-shin-value-type", "array");
    form.append(second);

    expect(readFormValues(form).frameworks).toEqual(["react", "vue"]);

    const emptyForm = document.createElement("form");
    const overlayInput = document.createElement("input");
    overlayInput.type = "hidden";
    overlayInput.value = "svelte";
    overlayInput.setAttribute("data-shin-value-type", "array");
    document.body.append(emptyForm);
    expect(
      readFormValues(emptyForm, [{ name: "frameworks", element: overlayInput }]).frameworks,
    ).toEqual(["svelte"]);

    form.remove();
    emptyForm.remove();
  });

  test("accepts a live iterator as overlay without consuming it twice", () => {
    const form = makeForm();
    const hidden = document.createElement("input");
    hidden.name = "custom";
    hidden.value = "overlay-value";
    const overlay = new Map([["custom", { name: "custom", element: hidden as Element | null }]]);

    const values = readFormValues(form, overlay.values());
    expect(values.custom).toBe("overlay-value");

    form.remove();
  });

  test("reads an unchecked radio group as an empty string", () => {
    const form = document.createElement("form");
    for (const value of ["free", "pro"]) {
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "plan";
      radio.value = value;
      form.append(radio);
    }
    document.body.append(form);

    expect(readFormValues(form).plan).toBe("");

    form.remove();
  });
});

describe("constraint validation", () => {
  test("maps validity states to readable messages", () => {
    const input = document.createElement("input");
    input.required = true;
    expect(getConstraintErrorMessage(input)).toBe("This field is required");

    input.type = "email";
    input.required = false;
    input.value = "nope";
    expect(getConstraintErrorMessage(input)).toBe("Please enter a valid email address");

    input.type = "text";
    input.value = "ab";
    input.minLength = 3;
    expect(getConstraintErrorMessage(input)).toBe("Must be at least 3 characters");
  });

  test("finds the first invalid control in a form", () => {
    const form = makeForm();
    expect(findFirstInvalidElement(form)?.getAttribute("name")).toBe("email");
    form.remove();

    const validForm = document.createElement("form");
    validForm.innerHTML = `<input name="name" value="Shin" />`;
    document.body.append(validForm);
    expect(findFirstInvalidElement(validForm)).toBeNull();
    validForm.remove();
  });

  test("collects native and custom errors", () => {
    const form = makeForm();
    const email = form.querySelector<HTMLInputElement>('[name="email"]')!;
    const age = form.querySelector<HTMLInputElement>('[name="age"]')!;

    const result = collectConstraintErrors({
      fields: [
        { name: "email", element: email },
        {
          name: "age",
          element: age,
          options: {
            validate: (value) => (Number(value) > 100 ? "Too old" : undefined),
          },
        },
      ],
      form,
    });

    expect(result.errors.email).toContain("valid email");
    expect(result.firstInvalidName).toBe("email");

    form.remove();
  });

  test("skips custom validation for disabled fields", () => {
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.name = "email";
    input.disabled = true;
    form.append(input);
    document.body.append(form);

    const result = collectConstraintErrors({
      fields: [
        {
          name: "email",
          element: input,
          options: { validate: (value) => (value ? undefined : "Email is required") },
        },
      ],
      form,
    });

    expect(result.errors.email).toBeUndefined();
    expect(result.firstInvalidName).toBeUndefined();

    form.remove();
  });

  test("collectFormErrors merges schema and constraint errors", async () => {
    const form = makeForm();
    const email = form.querySelector<HTMLInputElement>('[name="email"]')!;

    const result = await collectFormErrors({
      values: { name: "" },
      fields: [{ name: "email", element: email }],
      form,
      schema: (values) => (values.name ? {} : { name: "Name is required" }),
    });

    expect(result.errors.name).toBe("Name is required");
    expect(result.errors.email).toContain("valid email");

    form.remove();
  });
});
