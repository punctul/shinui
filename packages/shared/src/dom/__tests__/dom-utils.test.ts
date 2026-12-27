import { describe, expect, test } from "bun:test";
import { createElement, Fragment } from "react";
import { describedBy } from "../aria";
import { compareDocumentOrder } from "../order";
import { getNodeText } from "../text";

describe("shared DOM utilities", () => {
  test("describedBy drops empty ids and returns undefined when none remain", () => {
    expect(describedBy()).toBeUndefined();
    expect(describedBy(undefined, null, "")).toBeUndefined();
    expect(describedBy("   ", "\t")).toBeUndefined();
    expect(describedBy("error", undefined, "helper")).toBe("error helper");
    expect(describedBy(" error ", "   ", " helper ")).toBe("error helper");
  });

  test("getNodeText flattens strings, numbers, arrays and React elements", () => {
    expect(getNodeText("Hello")).toBe("Hello");
    expect(getNodeText(42)).toBe("42");
    expect(getNodeText(["a", 1, null, undefined])).toBe("a1");
    expect(
      getNodeText(createElement(Fragment, null, "Save", createElement("span", null, " changes"))),
    ).toBe("Save changes");
    expect(getNodeText(["Hello ", createElement("b", null, "World")])).toBe("Hello World");
    expect(getNodeText(["Hello", createElement("b", null, "World")])).toBe("HelloWorld");
  });

  test("compareDocumentOrder follows live DOM order and is safe for missing nodes", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    document.body.append(first, second);

    expect(compareDocumentOrder(first, second)).toBe(-1);
    expect(compareDocumentOrder(second, first)).toBe(1);
    expect(compareDocumentOrder(first, first)).toBe(0);
    expect(compareDocumentOrder(null, second)).toBe(0);

    first.remove();
    second.remove();
  });
});
