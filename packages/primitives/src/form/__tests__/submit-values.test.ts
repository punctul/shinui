import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { collectConstraintErrors, collectFormErrors } from "../collect-form-errors";
import { readFormValues } from "../read-form-values";
import type { StandardSchemaV1 } from "../types";
import { useForm } from "../use-form";

const formFrom = (html: string) => {
  const form = document.createElement("form");
  form.innerHTML = html;
  // happy-dom does not apply `:disabled` through `<fieldset disabled>`; browsers do.
  for (const el of Array.from(form.querySelectorAll("fieldset[disabled] input"))) {
    Object.defineProperty(el, "matches", { value: (query: string) => query === ":disabled" });
  }
  return form;
};

describe("form submit values", () => {
  test("returns the schema's coerced output", async () => {
    const schema = {
      "~standard": {
        version: 1,
        vendor: "test",
        validate: (value: unknown) => ({
          value: { age: Number((value as { age: string }).age) },
        }),
      },
    } as StandardSchemaV1<Record<string, unknown>>;
    const result = await collectFormErrors<Record<string, unknown>>({
      values: { age: "42" },
      fields: [],
      schema,
    });
    expect(result.output).toEqual({ age: 42 });
  });

  test("skips controls inside a disabled fieldset", () => {
    const form = formFrom(
      `<input name="a" value="1"><fieldset disabled><input name="b" value="2"></fieldset>`,
    );
    expect(readFormValues(form)).toEqual({ a: "1" });
  });

  test("reports an empty required hidden control, unless disabled", () => {
    const form = formFrom(
      `<input type="hidden" name="plan" data-shin-required value="">
       <input type="hidden" data-shin-name="tags" data-shin-required>
       <fieldset disabled><input type="hidden" name="off" data-shin-required value=""></fieldset>`,
    );
    expect(collectConstraintErrors({ fields: [], form }).errors).toEqual({
      plan: "This field is required",
      tags: "This field is required",
    });
  });

  test("useForm.handleSubmit passes the schema's coerced output to onValid", async () => {
    const schema = {
      "~standard": {
        version: 1,
        vendor: "test",
        validate: (value: unknown) => ({
          value: { age: Number((value as { age: string }).age) },
        }),
      },
    } as StandardSchemaV1<Record<string, unknown>>;
    const onValid = mock();
    const { result } = renderHook(() => useForm({ defaultValues: { age: "42" }, schema }));
    await act(async () => {
      await result.current.handleSubmit(onValid)();
    });
    expect(onValid).toHaveBeenCalledTimes(1);
    expect(onValid.mock.calls[0]?.[0]).toEqual({ age: 42 });
  });
});
