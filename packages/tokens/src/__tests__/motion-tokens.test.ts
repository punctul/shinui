import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SHIN_DURATIONS, SHIN_EASINGS, SHIN_MOTIONS } from "../index";

describe("@punctul/tokens - Motion Tokens & CSS Sync", () => {
  const cssPath = join(import.meta.dir, "..", "tokens.css");
  const cssContent = readFileSync(cssPath, "utf-8");
  // Compare ignoring whitespace so a formatter wrapping long values (e.g. the
  // spring-bounce easing) does not break the sync check.
  const strip = (value: string) => value.replace(/\s+/g, "");

  test("every exported duration has a matching CSS custom property", () => {
    for (const [key, value] of Object.entries(SHIN_DURATIONS)) {
      expect(strip(cssContent)).toContain(strip(`--shin-duration-${key}: ${value};`));
    }
  });

  test("every exported easing has a matching CSS custom property", () => {
    for (const [key, value] of Object.entries(SHIN_EASINGS)) {
      expect(strip(cssContent)).toContain(strip(`--shin-ease-${key}: ${value};`));
    }
  });

  test("CSS defines the loop iteration token used by infinite animations", () => {
    expect(cssContent).toContain("--shin-animation-iteration: infinite;");
  });

  test("semantic motion shorthands resolve through exported duration/easing tokens", () => {
    for (const [key, value] of Object.entries(SHIN_MOTIONS)) {
      const match = new RegExp(`--shin-motion-${key}:\\s*([^;]+);`).exec(cssContent);
      expect(match?.[1], `--shin-motion-${key} missing in tokens.css`).toContain(
        "var(--shin-duration-",
      );
      expect(match?.[1]).toContain("var(--shin-ease-");
      expect(value as string).toBe(`var(--shin-motion-${key})`);
    }
  });

  test("composite transition tokens compose duration and easing tokens", () => {
    expect(cssContent).toContain(
      "--shin-transition-normal: var(--shin-duration-normal) var(--shin-ease-smooth);",
    );
    expect(cssContent).toContain(
      "--shin-transition-slow: var(--shin-duration-slow) var(--shin-ease-smooth);",
    );
    expect(cssContent).toContain(
      "--shin-transition-spatial: var(--shin-duration-slow) var(--shin-ease-smooth);",
    );
  });

  test("reduced-motion override zeroes durations and caps loop iterations", () => {
    const reducedMotionBlock = cssContent.slice(
      cssContent.indexOf("@media (prefers-reduced-motion: reduce)"),
    );
    expect(reducedMotionBlock.length).toBeGreaterThan(0);
    for (const key of Object.keys(SHIN_DURATIONS)) {
      expect(reducedMotionBlock).toContain(`--shin-duration-${key}: 1ms;`);
    }
    expect(reducedMotionBlock).toContain("--shin-animation-iteration: 1;");
  });

  test("duration values match between the JS API and CSS", () => {
    expect(SHIN_DURATIONS.fast).toBe("150ms");
    expect(SHIN_DURATIONS.normal).toBe("250ms");
    expect(SHIN_DURATIONS.draw).toBe("800ms");
    expect(SHIN_DURATIONS.stagger).toBe("40ms");
    expect(SHIN_EASINGS.spring).toBe("cubic-bezier(0.16, 1, 0.3, 1)");
    expect(SHIN_EASINGS["spring-bounce"]).toContain("linear(");
  });
});
