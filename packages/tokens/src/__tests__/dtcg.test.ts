import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDtcgTokens } from "../dtcg";
import { extractBaseTokens } from "../dtcg-css";

describe("createDtcgTokens", () => {
  test("groups tokens by domain and infers DTCG types", () => {
    const doc = createDtcgTokens({
      "--shin-primary": "oklch(0.6 0.2 250)",
      "--shin-space-sm": "0.5rem",
      "--shin-duration-fast": "150ms",
      "--shin-weight-medium": "500",
    });
    expect(doc).toEqual({
      primary: { default: { $type: "color", $value: "oklch(0.6 0.2 250)" } },
      space: { sm: { $type: "dimension", $value: "0.5rem" } },
      duration: { fast: { $type: "duration", $value: "150ms" } },
      weight: { medium: { $type: "fontWeight", $value: "500" } },
    });
  });

  test("classifies real tokens.css var() and color-mix() variables accurately", () => {
    const doc = createDtcgTokens({
      "--shin-surface-padding": "var(--shin-space-lg)",
      "--shin-secondary-hover": "color-mix(in oklch, var(--shin-secondary) 88%, black)",
      "--shin-trend-up": "var(--shin-success)",
    });
    expect(doc.surface).toEqual({
      padding: { $type: "dimension", $value: "var(--shin-space-lg)" },
    });
    expect(doc.secondary).toEqual({
      hover: {
        $type: "color",
        $value: "color-mix(in oklch, var(--shin-secondary) 88%, black)",
      },
    });
    expect(doc.trend).toEqual({
      up: { $type: "color", $value: "var(--shin-success)" },
    });
  });

  test("extracts light/default base values from real tokens.css", () => {
    const css = readFileSync(resolve(import.meta.dirname, "../tokens.css"), "utf-8");
    const document = createDtcgTokens(extractBaseTokens(css));
    expect(document).toMatchObject({
      primary: { default: { $value: "oklch(0.52 0.2 262)" } },
      bg: { default: { $value: "oklch(0.972 0.006 260)" } },
      control: { height: { $value: "2.5rem" } },
      shadow: { xs: { $value: "var(--shin-elevation-1)" } },
    });
  });

  test("excludes scoped [data-color] internals and classifies blur/pattern accurately", () => {
    const css = readFileSync(resolve(import.meta.dirname, "../tokens.css"), "utf-8");
    const base = extractBaseTokens(css);
    expect(base["--shin-c"]).toBeUndefined();
    expect(base["--shin-c-fg"]).toBeUndefined();
    expect(base["--shin-chart-pattern-ink-adaptive"]).toBeUndefined();

    const doc = createDtcgTokens(base);
    expect((doc.backdrop as Record<string, { $type?: string }>)?.blur?.$type).not.toBe("color");
    expect((doc.backdrop as Record<string, { $type?: string }>)?.["blur-radius"]?.$type).toBe(
      "dimension",
    );
    expect((doc.text as Record<string, { $type?: string }>)?.body?.$type).toBe("dimension");
    expect((doc.text as Record<string, { $type?: string }>)?.label?.$type).toBe("dimension");
    expect((doc.text as Record<string, { $type?: string }>)?.caption?.$type).toBe("dimension");
    expect((doc.chart as Record<string, { $type?: string }>)?.["pattern-1"]?.$type).not.toBe(
      "color",
    );
  });

  test("ignores prototype-polluting keys", () => {
    const doc = createDtcgTokens({
      "--shin-__proto__-polluted": "1px",
      "--shin-constructor-bad": "2px",
      "--shin-prototype-bad": "3px",
      "--shin-safe-token": "4px",
    });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect((Object as unknown as Record<string, unknown>).bad).toBeUndefined();
    expect(doc).toEqual({
      safe: { token: { $type: "dimension", $value: "4px" } },
    });
  });
});
