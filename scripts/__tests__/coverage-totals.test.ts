import { describe, expect, test } from "bun:test";
import {
  computeCoverageTotals,
  estimateUncoveredSource,
  isCountedSourcePath,
} from "../lib/coverage-totals";

describe("isCountedSourcePath", () => {
  test("counts only package source files", () => {
    expect(isCountedSourcePath("packages/core/src/button/Button.tsx")).toBe(true);
    expect(isCountedSourcePath("packages/cli/src/index.ts")).toBe(true);
    expect(isCountedSourcePath("apps/docs/content/components/button/doc.ts")).toBe(false);
    expect(isCountedSourcePath("scripts/check-coverage.ts")).toBe(false);
    expect(isCountedSourcePath("packages/core/src/button/__tests__/Button.test.tsx")).toBe(false);
    expect(isCountedSourcePath("packages/core/src/button/Button.test.ts")).toBe(false);
    expect(isCountedSourcePath("packages/core/dist/button/index.js")).toBe(false);
  });
});

describe("estimateUncoveredSource", () => {
  test("type-only and barrel files contribute zero", () => {
    const typeOnly = [
      'import type { ReactNode } from "react";',
      "export interface Props { children?: ReactNode; }",
      "export type Mode = 'a' | 'b';",
      'export * from "./button";',
      "",
    ].join("\n");
    expect(estimateUncoveredSource(typeOnly)).toEqual({ lines: 0, functions: 0 });
  });

  test("runtime files contribute uncovered lines and functions", () => {
    const runtime = [
      "export function add(a: number, b: number): number {",
      "  return a + b;",
      "}",
      "export const double = (n: number) => n * 2;",
      "",
    ].join("\n");
    const estimate = estimateUncoveredSource(runtime);
    expect(estimate.lines).toBeGreaterThan(0);
    expect(estimate.functions).toBeGreaterThan(0);
  });

  test("preserves runtime code that follows import statements", () => {
    const withImport = [
      'import { foo } from "./bar";',
      "export const x = foo();",
      "export const run = () => {",
      "  return foo()",
      "}",
      "",
    ].join("\n");
    const estimate = estimateUncoveredSource(withImport);
    expect(estimate.lines).toBeGreaterThan(0);
    expect(estimate.functions).toBeGreaterThan(0);
  });

  test("ignores braces inside string-literal types", () => {
    const withBraceLiteral = [
      'export type Brace = "{";',
      "export function f() {",
      "  return 1;",
      "}",
      "",
    ].join("\n");
    const estimate = estimateUncoveredSource(withBraceLiteral);
    expect(estimate.lines).toBe(2);
    expect(estimate.functions).toBe(1);
  });
});

describe("computeCoverageTotals", () => {
  const lcov = [
    "SF:packages/core/src/button/Button.tsx",
    "FNF:4",
    "FNH:3",
    "LF:10",
    "LH:8",
    "end_of_record",
    "SF:apps/docs/content/components/button/doc.ts",
    "FNF:1",
    "FNH:1",
    "LF:100",
    "LH:100",
    "end_of_record",
    "",
  ].join("\n");

  test("excludes docs records and adds unrecorded source with zero hits", () => {
    const totals = computeCoverageTotals(lcov, [
      { path: "packages/core/src/button/Button.tsx", source: "" },
      {
        path: "packages/core/src/avatar/AvatarImage.tsx",
        source: "export function f() {\n  return 1;\n}\n",
      },
      { path: "apps/docs/content/components/button/doc.ts", source: "export const doc = {};\n" },
    ]);

    expect(totals.linesHit).toBe(8);
    expect(totals.functionsHit).toBe(3);
    expect(totals.linesFound).toBe(12);
    expect(totals.functionsFound).toBe(5);
  });
});
