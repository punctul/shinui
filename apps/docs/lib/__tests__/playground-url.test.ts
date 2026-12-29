import { describe, expect, test } from "bun:test";
import type { PropControlConfig } from "../../components/playground/types";
import {
  buildPlaygroundUrl,
  decodePlaygroundValues,
  encodePlaygroundSearch,
  hasPlaygroundParams,
  sanitizePlaygroundHref,
} from "../playground-url";

const schema: Record<string, PropControlConfig> = {
  variant: { type: "select", options: ["solid", "outline"], defaultValue: "solid" },
  disabled: { type: "boolean", defaultValue: false },
  size: { type: "number", defaultValue: 32, min: 16, max: 64, step: 4 },
  label: { type: "string", defaultValue: "Save" },
  icon: { type: "slot", options: ["none", "star"], defaultValue: "none" },
};

const defaults = {
  variant: "solid",
  disabled: false,
  size: 32,
  label: "Save",
  icon: "none",
};

describe("playground URL state", () => {
  test("serializes only non-default values and preserves unrelated params", () => {
    const search = encodePlaygroundSearch(
      schema,
      { ...defaults, variant: "outline", disabled: true, label: "" },
      "?campaign=launch",
    );
    const params = new URLSearchParams(search);

    expect(params.get("variant")).toBe("outline");
    expect(params.get("disabled")).toBe("true");
    expect(params.get("label")).toBe("");
    expect(params.get("size")).toBeNull();
    expect(params.get("campaign")).toBe("launch");
  });

  test("round-trips values and drops schema keys back at their defaults", () => {
    const shared = "?variant=outline&disabled=true&size=48&label=Launch";
    const decoded = decodePlaygroundValues(schema, defaults, shared);
    expect(decoded).toEqual({
      ...defaults,
      variant: "outline",
      disabled: true,
      size: 48,
      label: "Launch",
    });

    const cleared = encodePlaygroundSearch(schema, { ...defaults }, "?variant=outline&campaign=x");
    const params = new URLSearchParams(cleared);
    expect(params.get("variant")).toBeNull();
    expect(params.get("campaign")).toBe("x");
  });

  test("ignores invalid options and clamps numeric bounds", () => {
    const decoded = decodePlaygroundValues(
      schema,
      defaults,
      "?variant=ghost&size=999&disabled=maybe&icon=star",
    );

    expect(decoded.variant).toBe("solid");
    expect(decoded.size).toBe(64);
    expect(decoded.disabled).toBe(false);
    expect(decoded.icon).toBe("star");
  });

  test("snaps numeric values to the control step", () => {
    const decoded = decodePlaygroundValues(schema, defaults, "?size=33");
    expect(decoded.size).toBe(32);

    const fractionalSchema: Record<string, PropControlConfig> = {
      threshold: { type: "number", defaultValue: 0, min: 0, max: 1, step: 0.1 },
    };
    const decodedFractional = decodePlaygroundValues(
      fractionalSchema,
      { threshold: 0 },
      "?threshold=0.3",
    );
    expect(decodedFractional.threshold).toBe(0.3);
  });

  test("detects and builds playground URLs", () => {
    expect(hasPlaygroundParams(schema, "?q=button")).toBe(false);
    expect(hasPlaygroundParams(schema, "?variant=outline")).toBe(true);

    const url = new URL(
      buildPlaygroundUrl(
        schema,
        { ...defaults, size: 40 },
        "https://shinui.dev/docs/components/button",
      ),
    );
    expect(url.pathname).toBe("/docs/components/button");
    expect(url.searchParams.get("size")).toBe("40");
    expect(url.searchParams.get("variant")).toBeNull();
  });

  test("validates omitted color and slot options against default allowlists", () => {
    const openSchema: Record<string, PropControlConfig> = {
      color: { type: "color", defaultValue: "default" },
      icon: { type: "slot", defaultValue: "none" },
    };
    const openDefaults = { color: "default", icon: "none" };

    expect(decodePlaygroundValues(openSchema, openDefaults, "?color=primary&icon=rocket")).toEqual({
      color: "primary",
      icon: "rocket",
    });

    expect(
      decodePlaygroundValues(openSchema, openDefaults, "?color=evil-css&icon=__proto__"),
    ).toEqual({ color: "default", icon: "none" });
  });

  test("accepts every preset icon for a slot without explicit options", () => {
    const openSchema: Record<string, PropControlConfig> = {
      slot: { type: "slot", defaultValue: "none" },
    };
    const openDefaults = { slot: "none" };

    expect(decodePlaygroundValues(openSchema, openDefaults, "?slot=heart")).toEqual({
      slot: "heart",
    });
    expect(decodePlaygroundValues(openSchema, openDefaults, "?slot=nope")).toEqual({
      slot: "none",
    });
  });
});

describe("sanitizePlaygroundHref", () => {
  test("keeps same-origin paths and anchors", () => {
    for (const href of ["/docs", "#section"]) expect(sanitizePlaygroundHref(href)).toBe(href);
  });

  test("rejects anything that can leave the origin", () => {
    for (const href of [
      "/\t/evil.com",
      "/\n/evil.com",
      "/\r/evil.com",
      "//evil.com",
      "/\\evil.com",
      "javascript:alert(1)",
      "https://evil.com",
    ]) {
      expect(sanitizePlaygroundHref(href)).toBeUndefined();
    }
  });
});
