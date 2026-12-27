import { describe, expect, test } from "bun:test";
import {
  ACCENT_HUE_OFFSET,
  buildPresetCss,
  buildThemeTokens,
  getPresetSwatches,
  getThemeChannels,
  THEME_PRESETS,
} from "../../content/theme-presets";

describe("getThemeChannels", () => {
  test("wraps the accent hue past 360", () => {
    const channels = getThemeChannels({ hue: 330, chroma: 20 });
    expect(channels.hue).toBe(330);
    expect(channels.accentHue).toBe((330 + ACCENT_HUE_OFFSET) % 360);
    expect(channels.accentHue).toBe(30);
    expect(getThemeChannels({ hue: 300, chroma: 20 }).accentHue).toBe(0);
  });

  test("clamps chroma and dark chroma values", () => {
    const high = getThemeChannels({ hue: 100, chroma: 20 });
    expect(high.chroma).toBeCloseTo(0.2, 10);
    expect(high.accentChroma).toBeCloseTo(0.22, 10);
    expect(high.darkChroma).toBeCloseTo(0.185, 10);
    expect(high.darkAccentChroma).toBeCloseTo(0.2, 10);

    const low = getThemeChannels({ hue: 100, chroma: 0 });
    expect(low.chroma).toBe(0);
    expect(low.accentChroma).toBe(0.02);
    expect(low.darkChroma).toBe(0.01);
    expect(low.darkAccentChroma).toBe(0.01);

    const minimal = getThemeChannels({ hue: 100, chroma: 1 });
    expect(minimal.darkChroma).toBe(0.01);
    expect(minimal.darkAccentChroma).toBe(0.01);
  });
});

describe("buildThemeTokens", () => {
  test("produces light, dark, and radius tokens from a preset", () => {
    const input = { hue: 262, chroma: 20, radius: 8 };
    const tokens = buildThemeTokens(input);
    const channels = getThemeChannels(input);

    expect(tokens.channels).toEqual(channels);
    for (const mode of [tokens.light, tokens.dark]) {
      expect(mode.primary).toStartWith("oklch(");
      expect(mode.primaryFg).toStartWith("oklch(");
      expect(mode.primaryHover).toStartWith("oklch(");
      expect(mode.primaryActive).toStartWith("oklch(");
      expect(mode.primarySubtle).toBe(`color-mix(in oklch, ${mode.primary} 12%, transparent)`);
      expect(mode.accent).toStartWith("oklch(");
      expect(mode.accentFg).toStartWith("oklch(");
      expect(mode.ring).toStartWith("oklch(");
    }
    expect(tokens.light.primary).toBe("oklch(0.52 0.20 262)");
    expect(tokens.light.accent).toBe("oklch(0.52 0.22 322)");
    expect(tokens.light.primaryFg).toBe("oklch(0.99 0 0)");
    expect(tokens.dark.primaryFg).toBe("oklch(0.12 0.01 260)");
    expect(tokens.radius).toEqual({ sm: "4px", md: "8px", lg: "12px", xl: "16px" });
  });

  test("never produces negative radius tokens", () => {
    const { radius } = buildThemeTokens({ hue: 262, chroma: 20, radius: 2 });
    expect(radius).toEqual({ sm: "0px", md: "2px", lg: "6px", xl: "10px" });
  });

  test("getPresetSwatches mirrors the token values", () => {
    const swatches = getPresetSwatches({ hue: 155, chroma: 16 });
    const tokens = buildThemeTokens({ hue: 155, chroma: 16, radius: 0 });
    expect(swatches.light).toEqual({
      primary: tokens.light.primary,
      accent: tokens.light.accent,
      primaryFg: tokens.light.primaryFg,
    });
    expect(swatches.dark).toEqual({
      primary: tokens.dark.primary,
      accent: tokens.dark.accent,
      primaryFg: tokens.dark.primaryFg,
    });
  });
});

describe("buildPresetCss", () => {
  test("emits :root and dark blocks with expected token keys per preset", () => {
    for (const preset of THEME_PRESETS) {
      const css = buildPresetCss({
        hue: preset.hue,
        chroma: preset.chroma,
        radius: preset.radius,
      });
      const tokens = buildThemeTokens(preset);

      expect(css).toContain(":root {");
      expect(css).toContain('.dark,\n[data-theme="dark"] {');
      for (const key of [
        "--shin-primary",
        "--shin-primary-fg",
        "--shin-primary-hover",
        "--shin-primary-active",
        "--shin-primary-subtle",
        "--shin-accent",
        "--shin-accent-fg",
        "--shin-ring",
        "--shin-radius-sm",
        "--shin-radius-md",
        "--shin-radius-lg",
        "--shin-radius-xl",
      ]) {
        expect(css).toContain(`${key}:`);
      }

      const [rootBlock, darkBlock] = css.split('.dark,\n[data-theme="dark"] {');
      expect(rootBlock).toContain(`--shin-primary: ${tokens.light.primary};`);
      expect(rootBlock).toContain(`--shin-radius-md: ${preset.radius}px;`);
      expect(darkBlock).toContain(`--shin-primary: ${tokens.dark.primary};`);
      expect(darkBlock).not.toContain("--shin-radius-");
    }
  });
});
