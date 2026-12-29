import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const SRC_DIR = resolve(import.meta.dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "__tests__") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, out);
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

const sourceFiles = walk(SRC_DIR);

function filesMatching(regex: RegExp): string[] {
  return sourceFiles
    .filter((file) => regex.test(readFileSync(file, "utf-8")))
    .map((file) => relative(SRC_DIR, file));
}

describe("ShinUI composition rules (React 19 idioms)", () => {
  test("cloneElement is banned across @punctul/core", () => {
    const offenders = filesMatching(/\bcloneElement\s*\(/);
    expect(offenders).toEqual([]);
  });

  test("no legacy forwardRef / MutableRefObject / useContext / useFormState / defaultProps", () => {
    expect(filesMatching(/\bforwardRef\s*\(/)).toEqual([]);
    expect(filesMatching(/\bMutableRefObject\b/)).toEqual([]);
    expect(filesMatching(/\buseContext\s*\(/)).toEqual([]);
    expect(filesMatching(/\buseFormState\s*\(/)).toEqual([]);
    expect(filesMatching(/\bdefaultProps\b/)).toEqual([]);
  });

  test("every component directory ships a test suite", () => {
    const missing: string[] = [];
    for (const entry of readdirSync(SRC_DIR)) {
      const dir = resolve(SRC_DIR, entry);
      if (!statSync(dir).isDirectory()) continue;
      if (entry === "__tests__" || entry === "styles" || entry === "internal") continue;
      const hasTests = readdirSync(dir).includes("__tests__");
      if (!hasTests) missing.push(entry);
    }
    expect(missing).toEqual([]);
  });

  test("components never discard a children prop with an ignored destructuring binding", () => {
    const offenders = filesMatching(/\bchildren\s*:\s*_[A-Za-z0-9_$]*/);
    expect(offenders).toEqual([]);
  });

  test("server subpaths keep client islands in their own nested entry", () => {
    // A component entry must not relatively import a module chain that ends in
    // a "use client" file — client islands belong in `<comp>/<name>/index.ts`
    // and are imported through a self-package specifier instead.
    const serverEntries = [
      "accordion/index.ts",
      "alert-dialog/slots/index.ts",
      "avatar/index.ts",
      "button/index.ts",
      "chart/index.ts",
      "codeblock/index.ts",
      "input/index.ts",
      "list/index.ts",
      "modal/slots/index.ts",
      "nav/index.ts",
      "pagination/index.ts",
      "select/native/index.ts",
      "table/index.ts",
      "textarea/index.ts",
    ];
    const offenders: string[] = [];
    const contextOffenders: string[] = [];

    const readContent = (file: string): string => readFileSync(resolve(SRC_DIR, file), "utf-8");
    const reachesClient = (file: string, seen = new Set<string>()): boolean => {
      if (seen.has(file)) return false;
      seen.add(file);
      const content = readContent(file);
      if (/["']use client["']/.test(content)) return true;
      if (/\bcreateContext\s*[<(]/.test(content)) {
        contextOffenders.push(file);
      }
      for (const match of content.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
        const base = resolve(resolve(SRC_DIR, file, ".."), match[1] as string);
        const candidates = [
          base,
          `${base}.ts`,
          `${base}.tsx`,
          resolve(base, "index.ts"),
          resolve(base, "index.tsx"),
        ];
        for (const candidate of candidates) {
          if (existsSync(candidate) && statSync(candidate).isFile()) {
            const relativeCandidate = relative(SRC_DIR, candidate);
            if (reachesClient(relativeCandidate, seen)) return true;
          }
        }
      }
      return false;
    };

    for (const entry of serverEntries) {
      if (reachesClient(entry)) {
        offenders.push(entry);
      }
    }
    expect(offenders).toEqual([]);
    expect(contextOffenders).toEqual([]);
  });

  test("files without a use-client directive must not call client-only hooks", () => {
    // `useId` is intentionally excluded: React 19 supports it in Server Components.
    // Word-boundary match (no trailing `(`) also catches generic calls such as
    // `useState<ChartTooltipData | null>(null)` that a call-site regex misses.
    const clientOnlyHookPattern =
      /\b(useState|useEffect|useLayoutEffect|useRef|useCallback|useMemo|useSyncExternalStore|useReducer)\b/;
    // Any value import from @punctul/primitives pulls in stateful hooks; only
    // `import type` is safe inside a Server Component.
    const primitivesValueImportPattern =
      /import\s+(?!type\b)[\s\S]{0,400}?from\s+["']@punctul\/primitives(?:\/[a-z]+)?["']/;
    const offenders = sourceFiles
      .filter((file) => {
        const content = readFileSync(file, "utf-8");
        if (/["']use client["']/.test(content)) return false;
        return clientOnlyHookPattern.test(content) || primitivesValueImportPattern.test(content);
      })
      .map((file) => relative(SRC_DIR, file));
    expect(offenders).toEqual([]);
  });
});
