import { describe, expect, mock, test } from "bun:test";
import { focusFirstInvalidField } from "../focus-first-invalid";

function makeInput(value = ""): HTMLInputElement {
  const input = document.createElement("input");
  input.value = value;
  return input;
}

function spyFocusAndScroll(element: HTMLInputElement) {
  const focus = mock(() => {});
  const scrollIntoView = mock(() => {});
  Object.defineProperty(element, "focus", { value: focus, configurable: true });
  Object.defineProperty(element, "scrollIntoView", {
    value: scrollIntoView,
    configurable: true,
  });
  return { focus, scrollIntoView };
}

describe("focusFirstInvalidField", () => {
  test("focuses and reveals the schema-named registered field", () => {
    const input = makeInput("");
    const { focus, scrollIntoView } = spyFocusAndScroll(input);

    focusFirstInvalidField(
      "email",
      (name) => (name === "email" ? { element: input } : undefined),
      null,
    );

    expect(focus).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "center" });
  });

  test("falls back to the first natively invalid control when the named field is unregistered", () => {
    const form = document.createElement("form");
    const valid = makeInput("ok");
    const invalid = makeInput("");
    invalid.required = true;
    form.append(valid, invalid);
    const validSpy = spyFocusAndScroll(valid);
    const invalidSpy = spyFocusAndScroll(invalid);

    focusFirstInvalidField("missing", () => undefined, form);

    expect(validSpy.focus).not.toHaveBeenCalled();
    expect(invalidSpy.focus).toHaveBeenCalledTimes(1);
    expect(invalidSpy.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  test("honors prefers-reduced-motion with instant scrolling", () => {
    const input = makeInput("");
    const { scrollIntoView } = spyFocusAndScroll(input);
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
    })) as unknown as typeof window.matchMedia;

    try {
      focusFirstInvalidField("email", () => ({ element: input }), null);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
