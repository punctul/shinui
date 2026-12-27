import { describe, expect, test } from "bun:test";
import { resolveColor } from "../index";

describe("@punctul/tokens - resolveColor & token mapping", () => {
  test("resolves semantic intent colors to CSS variables", () => {
    expect(resolveColor("primary")).toBe("var(--shin-primary)");
    expect(resolveColor("secondary")).toBe("var(--shin-secondary)");
    expect(resolveColor("accent")).toBe("var(--shin-accent)");
    expect(resolveColor("success")).toBe("var(--shin-success)");
    expect(resolveColor("warning")).toBe("var(--shin-warning)");
    expect(resolveColor("danger")).toBe("var(--shin-danger)");
  });

  test("resolves text and surface colors to CSS variables", () => {
    expect(resolveColor("muted")).toBe("var(--shin-fg-muted)");
    expect(resolveColor("subtle")).toBe("var(--shin-fg-subtle)");
    expect(resolveColor("fg")).toBe("var(--shin-fg)");
    expect(resolveColor("bg")).toBe("var(--shin-bg)");
    expect(resolveColor("surface")).toBe("var(--shin-surface)");
    expect(resolveColor("border")).toBe("var(--shin-border)");
  });

  test("resolves chart palette tokens (chart-1 to chart-8)", () => {
    expect(resolveColor("chart-1")).toBe("var(--shin-chart-1)");
    expect(resolveColor("chart-2")).toBe("var(--shin-chart-2)");
    expect(resolveColor("chart-3")).toBe("var(--shin-chart-3)");
    expect(resolveColor("chart-4")).toBe("var(--shin-chart-4)");
    expect(resolveColor("chart-5")).toBe("var(--shin-chart-5)");
    expect(resolveColor("chart-6")).toBe("var(--shin-chart-6)");
    expect(resolveColor("chart-7")).toBe("var(--shin-chart-7)");
    expect(resolveColor("chart-8")).toBe("var(--shin-chart-8)");
  });

  test("resolves extended semantic, derived, syntax, and trend tokens", () => {
    expect(resolveColor("warning-text")).toBe("var(--shin-warning-text)");
    expect(resolveColor("info")).toBe("var(--shin-info)");
    expect(resolveColor("info-fg")).toBe("var(--shin-info-fg)");
    expect(resolveColor("danger-text")).toBe("var(--shin-danger-text)");
    expect(resolveColor("success-text")).toBe("var(--shin-success-text)");
    expect(resolveColor("inverse-surface")).toBe("var(--shin-inverse-surface)");
    expect(resolveColor("selection-bg")).toBe("var(--shin-selection-bg)");
    expect(resolveColor("primary-active")).toBe("var(--shin-primary-active)");
    expect(resolveColor("surface-hover")).toBe("var(--shin-surface-hover)");
    expect(resolveColor("chart-seq-1")).toBe("var(--shin-chart-seq-1)");
    expect(resolveColor("border-hover")).toBe("var(--shin-border-hover)");
    expect(resolveColor("border-control")).toBe("var(--shin-border-control)");
    expect(resolveColor("kbd-edge")).toBe("var(--shin-kbd-edge)");
    expect(resolveColor("primary-hover")).toBe("var(--shin-primary-hover)");
    expect(resolveColor("secondary-hover")).toBe("var(--shin-secondary-hover)");
    expect(resolveColor("syntax-keyword")).toBe("var(--shin-syntax-keyword)");
    expect(resolveColor("trend-up")).toBe("var(--shin-trend-up)");
    expect(resolveColor("backdrop")).toBe("var(--shin-backdrop)");
  });

  test("preserves existing raw CSS variables and custom hex/rgb colors", () => {
    expect(resolveColor("var(--shin-primary)")).toBe("var(--shin-primary)");
    expect(resolveColor("var(--custom-accent)")).toBe("var(--custom-accent)");
    expect(resolveColor("#6366f1")).toBe("#6366f1");
    expect(resolveColor("rgb(34, 197, 94)")).toBe("rgb(34, 197, 94)");
    expect(resolveColor("transparent")).toBe("transparent");
  });

  test("handles undefined with and without fallback", () => {
    expect(resolveColor(undefined)).toBeUndefined();
    expect(resolveColor(undefined, "primary")).toBe("var(--shin-primary)");
    expect(resolveColor(undefined, "var(--shin-accent)")).toBe("var(--shin-accent)");
    expect(resolveColor(undefined, "#000")).toBe("#000");
  });

  test("treats an empty color string as missing and uses the fallback", () => {
    expect(resolveColor("")).toBeUndefined();
    expect(resolveColor("", "primary")).toBe("var(--shin-primary)");
    expect(resolveColor("", "#000")).toBe("#000");
  });
});
