import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  SHIN_COLOR_TOKENS,
  SHIN_CONTAINERS,
  SHIN_FONT_WEIGHTS,
  SHIN_INTENT_COLORS,
  SHIN_LINE_HEIGHTS,
  SHIN_RADII,
  SHIN_SHADOWS,
  SHIN_TEXT_SIZES,
  SHIN_TRACKINGS,
  SHIN_Z_INDEX,
} from "../index";

describe("@punctul/tokens - Token Parity & CSS Sync", () => {
  const cssPath = join(__dirname, "../tokens.css");
  const cssContent = readFileSync(cssPath, "utf-8");

  test("all SHIN_INTENT_COLORS have corresponding [data-color] rules in tokens.css", () => {
    for (const intent of SHIN_INTENT_COLORS) {
      const pattern = new RegExp(`\\[data-color=["']?${intent}["']?\\]`);
      expect(pattern.test(cssContent)).toBe(true);
    }
  });

  test("tokens.css registers --shin-c and --shin-c-fg as non-inheriting @property", () => {
    expect(cssContent).toContain("@property --shin-c");
    expect(cssContent).toContain("@property --shin-c-fg");
    expect(cssContent).toContain("inherits: false;");
  });

  test("all CSS variables in SHIN_COLOR_TOKENS are defined in tokens.css", () => {
    const rootBlockMatch = cssContent.match(/:root\s*\{([\s\S]*?)\}/);
    expect(rootBlockMatch).not.toBeNull();
    const rootBlock = rootBlockMatch?.[1] ?? "";

    for (const [_key, varString] of Object.entries(SHIN_COLOR_TOKENS)) {
      const varNameMatch = varString.match(/var\((--shin-[a-z0-9-]+)\)/);
      if (varNameMatch) {
        const varName = varNameMatch[1];
        const isPresent = rootBlock.includes(`${varName}:`) || cssContent.includes(`${varName}:`);
        expect(isPresent).toBe(true);
      }
    }
  });

  test("tokens.css includes relative-color auto-contrast rule for custom colors", () => {
    expect(cssContent).toContain('[data-color="custom"]');
    expect(cssContent).toContain("oklch(from var(--shin-c)");
  });

  test("container tokens are defined and mapped to Tailwind --container-*", () => {
    const tailwindContent = readFileSync(join(__dirname, "../tailwind.css"), "utf-8");

    for (const [name, value] of Object.entries(SHIN_CONTAINERS)) {
      const cssVar = value.match(/var\((--shin-container-[a-z0-9-]+)\)/)?.[1];
      expect(cssVar).toBeDefined();
      expect(cssContent).toContain(`${cssVar}:`);
      expect(tailwindContent).toContain(`--container-${name}: var(${cssVar});`);
    }
  });

  test("container names do not collide with the spacing scale", () => {
    for (const name of Object.keys(SHIN_CONTAINERS)) {
      expect(cssContent).not.toContain(`--spacing-${name}:`);
    }
  });

  test("typography and layer scales are defined in tokens.css", () => {
    const scales = [
      ["text", SHIN_TEXT_SIZES],
      ["leading", SHIN_LINE_HEIGHTS],
      ["tracking", SHIN_TRACKINGS],
      ["weight", SHIN_FONT_WEIGHTS],
      ["radius", SHIN_RADII],
      ["shadow", SHIN_SHADOWS],
      ["z", SHIN_Z_INDEX],
    ] as const;

    for (const [prefix, scale] of scales) {
      for (const name of Object.keys(scale)) {
        expect(cssContent).toContain(`--shin-${prefix}-${name}:`);
      }
    }
  });

  test("Tailwind maps the radius and shadow scales", () => {
    const tailwindContent = readFileSync(join(__dirname, "../tailwind.css"), "utf-8");

    for (const name of Object.keys(SHIN_RADII)) {
      expect(tailwindContent).toContain(`--radius-${name}: var(--shin-radius-${name});`);
    }
    for (const name of Object.keys(SHIN_SHADOWS)) {
      expect(tailwindContent).toContain(`--shadow-${name}: var(--shin-shadow-${name});`);
    }
  });

  test("Tailwind exposes the namespaced typography utilities", () => {
    const tailwindContent = readFileSync(join(__dirname, "../tailwind.css"), "utf-8");

    for (const name of Object.keys(SHIN_TEXT_SIZES)) {
      expect(tailwindContent).toContain(`--text-shin-${name}: var(--shin-text-${name});`);
      expect(tailwindContent).toContain(`--text-shin-${name}--line-height:`);
    }
    for (const name of Object.keys(SHIN_LINE_HEIGHTS)) {
      expect(tailwindContent).toContain(`--leading-shin-${name}: var(--shin-leading-${name});`);
    }
    for (const name of Object.keys(SHIN_TRACKINGS)) {
      expect(tailwindContent).toContain(`--tracking-shin-${name}: var(--shin-tracking-${name});`);
    }
  });
});
