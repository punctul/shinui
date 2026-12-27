import { describe, expect, test } from "bun:test";
import { collectFormErrors } from "../collect-form-errors";
import { findFirstInvalidElement, getConstraintErrorMessage } from "../constraint-validation";
import { readFormValues } from "../read-form-values";

type ValidityFlags = Partial<
  Pick<
    ValidityState,
    | "customError"
    | "valueMissing"
    | "typeMismatch"
    | "patternMismatch"
    | "tooShort"
    | "tooLong"
    | "rangeUnderflow"
    | "rangeOverflow"
    | "stepMismatch"
    | "badInput"
    | "valid"
  >
>;

function withValidity<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
  element: T,
  flags: ValidityFlags,
  validationMessage = "",
): T {
  Object.defineProperty(element, "validity", { configurable: true, value: flags });
  Object.defineProperty(element, "validationMessage", {
    configurable: true,
    value: validationMessage,
  });
  return element;
}

describe("getConstraintErrorMessage", () => {
  test("prefers the native custom error message", () => {
    const input = withValidity(document.createElement("input"), { customError: true }, "Taken");
    expect(getConstraintErrorMessage(input)).toBe("Taken");
  });

  test("maps valueMissing to the default message", () => {
    const input = withValidity(document.createElement("input"), { valueMissing: true });
    expect(getConstraintErrorMessage(input)).toBe("This field is required");
  });

  test("specialises typeMismatch for email and url, and respects overrides", () => {
    const email = withValidity(document.createElement("input"), { typeMismatch: true });
    email.type = "email";
    expect(getConstraintErrorMessage(email)).toBe("Please enter a valid email address");

    const url = withValidity(document.createElement("input"), { typeMismatch: true });
    url.type = "url";
    expect(getConstraintErrorMessage(url)).toBe("Please enter a valid URL");

    const number = withValidity(document.createElement("input"), { typeMismatch: true });
    number.type = "number";
    expect(getConstraintErrorMessage(number)).toBe("Please enter a valid format");

    expect(getConstraintErrorMessage(email, { typeMismatch: "Custom" })).toBe("Custom");
  });

  test("maps pattern, step, and bad input mismatches", () => {
    expect(
      getConstraintErrorMessage(
        withValidity(document.createElement("input"), { patternMismatch: true }),
      ),
    ).toBe("Please match the requested format");
    expect(
      getConstraintErrorMessage(
        withValidity(document.createElement("input"), { stepMismatch: true }),
      ),
    ).toBe("Please enter a valid step value");
    expect(
      getConstraintErrorMessage(withValidity(document.createElement("input"), { badInput: true })),
    ).toBe("Please enter a valid value");
  });

  test("includes length and range bounds unless a custom message overrides them", () => {
    const short = withValidity(document.createElement("input"), { tooShort: true });
    short.minLength = 4;
    expect(getConstraintErrorMessage(short)).toBe("Must be at least 4 characters");
    expect(getConstraintErrorMessage(short, { tooShort: "Custom short" })).toBe("Custom short");

    const long = withValidity(document.createElement("input"), { tooLong: true });
    long.maxLength = 8;
    expect(getConstraintErrorMessage(long)).toBe("Must be at most 8 characters");

    const under = withValidity(document.createElement("input"), { rangeUnderflow: true });
    under.min = "3";
    expect(getConstraintErrorMessage(under)).toBe("Value must be greater than or equal to 3");

    const over = withValidity(document.createElement("input"), { rangeOverflow: true });
    over.max = "9";
    expect(getConstraintErrorMessage(over)).toBe("Value must be less than or equal to 9");
  });

  test("falls back to the browser message and then the generic custom error", () => {
    const withMessage = withValidity(document.createElement("input"), {}, "Browser says no");
    expect(getConstraintErrorMessage(withMessage)).toBe("Browser says no");

    expect(getConstraintErrorMessage(withValidity(document.createElement("input"), {}))).toBe(
      "Invalid value",
    );
  });

  test("returns an empty message for a valid control", () => {
    const valid = withValidity(document.createElement("input"), { valid: true });
    expect(getConstraintErrorMessage(valid)).toBe("");
  });
});

describe("findFirstInvalidElement", () => {
  test("returns the first invalid control", () => {
    const form = document.createElement("form");
    const valid = document.createElement("input");
    valid.value = "ok";
    const invalid = document.createElement("input");
    invalid.required = true;
    form.append(valid, invalid);

    expect(findFirstInvalidElement(form)).toBe(invalid);
  });

  test("returns null when every control is valid", () => {
    const form = document.createElement("form");
    const valid = document.createElement("input");
    valid.value = "ok";
    form.append(valid);

    expect(findFirstInvalidElement(form)).toBeNull();
  });
});

describe("readFormValues & collectFormErrors edge cases", () => {
  test("reads select-multiple arrays, skips disabled controls, deduplicates checkboxes, and safely stores __proto__", () => {
    const form = document.createElement("form");

    const select = document.createElement("select");
    select.name = "tags";
    select.multiple = true;
    for (const value of ["react", "bun", "ts"]) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.selected = value === "react" || value === "ts";
      select.appendChild(opt);
    }

    const disabledInput = document.createElement("input");
    disabledInput.name = "disabledField";
    disabledInput.value = "ignored";
    disabledInput.disabled = true;

    const cb1 = document.createElement("input");
    cb1.type = "checkbox";
    cb1.name = "features";
    cb1.value = "a";
    cb1.checked = true;
    const cb2 = document.createElement("input");
    cb2.type = "checkbox";
    cb2.name = "features";
    cb2.value = "b";
    cb2.checked = true;

    const protoInput = document.createElement("input");
    protoInput.name = "__proto__";
    protoInput.value = "polluted";

    form.append(select, disabledInput, cb1, cb2, protoInput);
    const values = readFormValues(form);

    expect(values.tags).toEqual(["react", "ts"]);
    expect(values.features).toEqual(["a", "b"]);
    expect(Object.hasOwn(values, "disabledField")).toBe(false);
    expect(Object.getOwnPropertyDescriptor(values, "__proto__")?.value).toBe("polluted");
    expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
  });

  test("collects errors from all invalid DOM controls and honors custom validate === false separately from required message", async () => {
    const form = document.createElement("form");
    const first = document.createElement("input");
    first.name = "first";
    first.required = true;
    const second = document.createElement("input");
    second.name = "second";
    second.required = true;
    const custom = document.createElement("input");
    custom.name = "custom";
    custom.value = "bad";
    form.append(first, second, custom);

    const { errors } = await collectFormErrors({
      values: { first: "", second: "", custom: "bad" },
      fields: [
        {
          name: "custom",
          element: custom,
          options: {
            required: "Must not appear on custom error",
            validate: () => false,
          },
        },
      ],
      form,
    });

    expect(errors.first).toBeDefined();
    expect(errors.second).toBeDefined();
    expect(errors.custom).toBe("Invalid value");
  });
});
