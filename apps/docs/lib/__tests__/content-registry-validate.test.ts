import { describe, expect, test } from "bun:test";
import type { ControlDefinition } from "../../components/playground/types";
import type { DocPropItem } from "../../content/types";
import {
  matchesDocDefault,
  normalizeDocPropNames,
  parseDocDefault,
  parseLiteralUnion,
  validatePlaygroundControls,
} from "../content-registry-validate";

function prop(overrides: Partial<DocPropItem> & Pick<DocPropItem, "name">): DocPropItem {
  return { type: "string", description: "", ...overrides };
}

describe("parseLiteralUnion", () => {
  test("parses quoted unions with and without undefined", () => {
    expect(parseLiteralUnion("'left' | 'right'")).toEqual(["left", "right"]);
    expect(parseLiteralUnion('"left" | "right"')).toEqual(["left", "right"]);
    expect(parseLiteralUnion("'left' | 'right' | undefined")).toEqual(["left", "right"]);
  });

  test("returns null for single values and non-literal types", () => {
    expect(parseLiteralUnion("'only'")).toBeNull();
    expect(parseLiteralUnion("string | number")).toBeNull();
    expect(parseLiteralUnion("boolean")).toBeNull();
    expect(parseLiteralUnion("'a' | string")).toBeNull();
  });

  test("keeps quoted pipes intact", () => {
    expect(parseLiteralUnion("'a|b' | 'c'")).toEqual(["a|b", "c"]);
    expect(parseLiteralUnion('"x|y" | "z" | undefined')).toEqual(["x|y", "z"]);
  });
});

describe("parseDocDefault", () => {
  test("unwraps quoted and numeric defaults", () => {
    expect(parseDocDefault("500")).toBe("500");
    expect(parseDocDefault("'left'")).toBe("left");
    expect(parseDocDefault('"left"')).toBe("left");
    expect(parseDocDefault("true")).toBe("true");
    expect(parseDocDefault(" false ")).toBe("false");
  });

  test("ignores missing, empty, and undefined defaults", () => {
    expect(parseDocDefault(undefined)).toBeNull();
    expect(parseDocDefault("")).toBeNull();
    expect(parseDocDefault("   ")).toBeNull();
    expect(parseDocDefault("undefined")).toBeNull();
  });
});

describe("matchesDocDefault", () => {
  test("matches numeric defaults numerically", () => {
    expect(matchesDocDefault("500", 500)).toBe(true);
    expect(matchesDocDefault("500", 400)).toBe(false);
    expect(matchesDocDefault("500", "500")).toBe(true);
    expect(matchesDocDefault("abc", 5)).toBe(false);
  });

  test("matches string and boolean defaults", () => {
    expect(matchesDocDefault("left", "left")).toBe(true);
    expect(matchesDocDefault("left", "right")).toBe(false);
    expect(matchesDocDefault("true", true)).toBe(true);
    expect(matchesDocDefault("true", false)).toBe(false);
    expect(matchesDocDefault("true", "true")).toBe(true);
  });
});

describe("normalizeDocPropNames", () => {
  test("strips options prefix and splits slash aliases", () => {
    expect(normalizeDocPropNames("options.timeout")).toEqual(["timeout"]);
    expect(normalizeDocPropNames("start / end")).toEqual(["start", "end"]);
  });
});

describe("validatePlaygroundControls", () => {
  const props: DocPropItem[] = [
    prop({ name: "variant", type: "'solid' | 'outline'", defaultValue: "'solid'" }),
    prop({ name: "size", type: "number", defaultValue: "32" }),
  ];

  test("passes a valid control", () => {
    const controls: Record<string, ControlDefinition> = {
      variant: { options: ["solid", "outline"], default: "solid" },
    };
    expect(validatePlaygroundControls("components", "button", props, controls)).toEqual([]);
  });

  test("reports options outside the documented union", () => {
    const controls: Record<string, ControlDefinition> = {
      variant: { options: ["solid", "outline", "ghost"], default: "solid" },
    };
    expect(validatePlaygroundControls("components", "button", props, controls)).toEqual([
      `content/components/button/playground.tsx control "variant": options [ghost] are not part of the documented type "'solid' | 'outline'"`,
    ]);
  });

  test("reports a default that does not match the documented defaultValue", () => {
    const controls: Record<string, ControlDefinition> = {
      variant: { options: ["solid", "outline"], default: "outline" },
    };
    expect(validatePlaygroundControls("components", "button", props, controls)).toEqual([
      `content/components/button/playground.tsx control "variant": default "outline" does not match documented defaultValue "'solid'" (mark the control with demo: true if this is an intentional showcase value)`,
    ]);
  });

  test("skips demo controls, demo-domain controls, and unknown props", () => {
    const controls: Record<string, ControlDefinition> = {
      variant: { options: ["ghost"], default: "ghost", demo: true },
      size: { default: 40 },
      helper: { default: "anything" },
    };
    expect(validatePlaygroundControls("components", "button", props, controls)).toEqual([]);
  });

  test("matches options-prefixed doc names and numeric defaults", () => {
    const docProps: DocPropItem[] = [
      prop({ name: "options.size", type: "'sm' | 'md'", defaultValue: "'md'" }),
    ];
    const controls: Record<string, ControlDefinition> = {
      size: { options: ["sm", "md"], default: "md" },
    };
    expect(validatePlaygroundControls("components", "select", docProps, controls)).toEqual([]);
  });
});

describe("validatePlaygroundControls name collisions", () => {
  test("validates against the first (root) prop", () => {
    const errors = validatePlaygroundControls(
      "components",
      "sample",
      [prop({ name: "mode", defaultValue: "'a'" }), prop({ name: "mode", defaultValue: "'b'" })],
      { mode: { default: "b" } },
    );
    expect(errors).toHaveLength(1);
  });
});
