import { describe, expect, test } from "bun:test";
import { getComponentDoc, getHookDoc } from "../../content/docs";

describe("docs slug lookup", () => {
  test("resolves generated component and hook docs", () => {
    expect(getComponentDoc("button")?.slug).toBe("button");
    expect(getHookDoc("use-form")?.slug).toBe("use-form");
  });

  test("ignores Object.prototype keys instead of returning inherited values", () => {
    for (const slug of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
      expect(getComponentDoc(slug)).toBeUndefined();
      expect(getHookDoc(slug)).toBeUndefined();
    }
  });
});
