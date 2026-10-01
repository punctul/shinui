import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "../../dist");

function readDist(relativePath: string): string {
  return readFileSync(resolve(DIST, relativePath), "utf-8");
}

function startsWithUseClient(code: string): boolean {
  return code.startsWith('"use client"') || code.startsWith("'use client'");
}

// These assertions need the built artifacts; the test setup warns when dist is
// missing (CI always builds before running the suite).
describe.skipIf(!existsSync(DIST))("built ESM boundaries", () => {
  test("server subpaths stay free of client islands", () => {
    const codeblock = readDist("codeblock/index.js");
    expect(startsWithUseClient(codeblock)).toBe(false);
    expect(codeblock).not.toContain("useClipboard");

    const button = readDist("button/index.js");
    expect(startsWithUseClient(button)).toBe(false);
    expect(button).not.toContain("useState");

    const list = readDist("list/index.js");
    expect(startsWithUseClient(list)).toBe(false);
    expect(list).not.toContain("useState");
  });

  test("client islands ship as their own 'use client' entries", () => {
    expect(startsWithUseClient(readDist("codeblock/copy/index.js"))).toBe(true);
    expect(startsWithUseClient(readDist("button/interactive/index.js"))).toBe(true);
    expect(startsWithUseClient(readDist("virtual-list/index.js"))).toBe(true);
  });

  test("server bundles resolve client islands through the package subpath", () => {
    expect(readDist("codeblock/index.js")).toContain("@punctul/core/codeblock/copy");
    expect(readDist("date-picker/index.js")).toContain("@punctul/core/calendar");
  });

  test("root barrel ships as a thin re-export shim with per-module client boundaries", () => {
    const root = readDist("index.js");
    expect(startsWithUseClient(root)).toBe(false);
    expect(root).toContain("./date-picker/index.js");
    expect(root).toContain("./button/interactive/index.js");
  });
});
