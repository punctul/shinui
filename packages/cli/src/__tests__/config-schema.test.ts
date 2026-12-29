import { describe, expect, it } from "bun:test";
import schema from "../../../../apps/docs/public/schema.json";
import { DEFAULT_CONFIG } from "../utils/config";

describe("published shinui.json schema", () => {
  it("documents every config key with the CLI default", () => {
    const { aliases, tailwind, style } = schema.properties;
    const defaults = (group: { properties: Record<string, { default: string }> }) =>
      Object.fromEntries(
        Object.entries(group.properties).map(([key, value]) => [key, value.default]),
      );

    expect(Object.keys(schema.properties).toSorted()).toEqual(
      Object.keys(DEFAULT_CONFIG).toSorted(),
    );
    expect(style.const).toBe(DEFAULT_CONFIG.style);
    expect(defaults(aliases)).toEqual({ ...DEFAULT_CONFIG.aliases });
    expect(defaults(tailwind)).toEqual({ ...DEFAULT_CONFIG.tailwind });
  });

  it("is served at the path the CLI writes into projects", () => {
    expect(new URL(DEFAULT_CONFIG.$schema ?? "").pathname).toBe("/schema.json");
  });
});
