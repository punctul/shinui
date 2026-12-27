import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { stripComments } from "./css";
import { walkFiles } from "./files";

export interface CoverageTotals {
  linesFound: number;
  linesHit: number;
  functionsFound: number;
  functionsHit: number;
}

const ROOT_DIR = resolve(import.meta.dirname, "..", "..");
const LCOV_FILE = resolve(ROOT_DIR, "coverage/lcov.info");
const COUNTED_ROOTS = [
  "packages/cli/src",
  "packages/core/src",
  "packages/primitives/src",
  "packages/shared/src",
  "packages/tokens/src",
] as const;
const COUNTED_PREFIX_RE = /^packages\/(?:cli|core|primitives|shared|tokens)\/src\//;

function normalizeSourcePath(sourcePath: string): string {
  const normalized = sourcePath.replace(/\\/g, "/").replace(/^\.\//, "");
  if (normalized.startsWith("/")) {
    return relative(ROOT_DIR, normalized).replace(/\\/g, "/");
  }
  return normalized;
}

export function isCountedSourcePath(sourcePath: string): boolean {
  const path = normalizeSourcePath(sourcePath);
  if (!COUNTED_PREFIX_RE.test(path)) return false;
  if (path.includes("/__tests__/") || path.includes("/dist/")) return false;
  const name = path.slice(path.lastIndexOf("/") + 1);
  if (name === "test-setup.ts") return false;
  return !/\.(?:test|spec)\.(?:ts|tsx)$/.test(name);
}

function skipQuotedString(source: string, start: number): number {
  const quote = source[start];
  for (let i = start + 1; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\\") {
      i += 1;
      continue;
    }
    if (ch === quote) return i;
  }
  return source.length;
}

function removeBalancedBlock(source: string, openIndex: number): { end: number; removed: string } {
  let depth = 0;
  for (let i = openIndex; i < source.length; i++) {
    const char = source[i];
    if (char === '"' || char === "'") {
      i = skipQuotedString(source, i);
      continue;
    }
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return { end: i + 1, removed: source.slice(openIndex, i + 1) };
      }
    }
  }
  return { end: source.length, removed: source.slice(openIndex) };
}

function removeStatements(source: string, pattern: RegExp): string {
  let result = source;
  for (;;) {
    const match = pattern.exec(result);
    if (!match) return result;
    const start = match.index;
    result = result.slice(0, start) + result.slice(start + match[0].length);
  }
}

function stripTypeOnlySyntax(source: string): string {
  let result = stripComments(source, { lineComments: true });

  // Interface declarations (balanced braces).
  for (;;) {
    const match = /\b(?:export\s+)?interface\s+[A-Za-z_$][\w$]*[^{]*\{/.exec(result);
    if (!match) break;
    const openIndex = match.index + match[0].length - 1;
    const { end } = removeBalancedBlock(result, openIndex);
    result = result.slice(0, match.index) + result.slice(end);
  }

  // Type aliases (balanced until the terminating top-level semicolon).
  for (;;) {
    const match = /\b(?:export\s+)?type\s+[A-Za-z_$][\w$]*(?:\s*<[^>]*>)?\s*=/.exec(result);
    if (!match) break;
    const start = match.index;
    let braces = 0;
    let parens = 0;
    let brackets = 0;
    let angles = 0;
    let end = result.length;
    for (let i = start + match[0].length; i < result.length; i++) {
      const char = result[i];
      if (char === '"' || char === "'") {
        i = skipQuotedString(result, i);
        continue;
      }
      if (char === "{") braces += 1;
      else if (char === "}") braces -= 1;
      else if (char === "(") parens += 1;
      else if (char === ")") parens -= 1;
      else if (char === "[") brackets += 1;
      else if (char === "]") brackets -= 1;
      else if (char === "<") angles += 1;
      else if (char === ">" && result[i - 1] !== "=") angles -= 1;
      else if (char === ";" && braces === 0 && parens === 0 && brackets === 0 && angles <= 0) {
        end = i + 1;
        break;
      }
    }
    result = result.slice(0, start) + result.slice(end);
  }

  // Runtime imports and re-exports are covered through their target files.
  result = removeStatements(result, /\bimport\s+(?:type\s+)?[\s\S]*?from\s*["'][^"']+["']\s*;?/);
  result = removeStatements(result, /\bimport\s*["'][^"']+["']\s*;?/);
  result = removeStatements(
    result,
    /\bexport\s+(?:type\s+)?(?:\*|\{[\s\S]*?\})\s+from\s*["'][^"']+["']\s*;?/,
  );
  result = result.replace(/\bexport\s+type\s+\{[\s\S]*?\}\s*;?/g, "");
  result = result.replace(/^\s*["']use client["']\s*;?/m, "");
  return result;
}

/**
 * Conservative executable-line/function estimate for source files that Bun's
 * coverage report never recorded (type-only modules collapse to zero).
 */
export function estimateUncoveredSource(source: string): { lines: number; functions: number } {
  const runtime = stripTypeOnlySyntax(source).replace(/`[\s\S]*?`/g, "`template`");
  let lines = 0;
  let functions = 0;

  for (const rawLine of runtime.split("\n")) {
    const line = rawLine.trim();
    if (line === "") continue;
    if (/^[\s{}()[\];,.<>/=+*?:|-]*$/.test(line)) continue;
    if (!/[A-Za-z0-9_$]/.test(line)) continue;
    lines += 1;
    functions += line.match(/\bfunction\b/g)?.length ?? 0;
    functions += line.match(/=>/g)?.length ?? 0;
  }

  return { lines, functions };
}

function addLcovRecord(totals: CoverageTotals, lcovText: string): Set<string> {
  const recorded = new Set<string>();
  const lines = lcovText.split("\n");
  let currentFile: string | null = null;
  let currentCounted = false;

  for (const line of lines) {
    if (line.startsWith("SF:")) {
      currentFile = normalizeSourcePath(line.slice(3).trim());
      currentCounted = isCountedSourcePath(currentFile);
      if (currentCounted) recorded.add(currentFile);
      continue;
    }
    if (!currentCounted) continue;

    if (line.startsWith("LF:")) {
      totals.linesFound += Number.parseInt(line.slice(3), 10);
    } else if (line.startsWith("LH:")) {
      totals.linesHit += Number.parseInt(line.slice(3), 10);
    } else if (line.startsWith("FNF:")) {
      totals.functionsFound += Number.parseInt(line.slice(4), 10);
    } else if (line.startsWith("FNH:")) {
      totals.functionsHit += Number.parseInt(line.slice(4), 10);
    }
  }

  return recorded;
}

export interface SourceFileSample {
  path: string;
  source: string;
}

/** Aggregates lcov records plus unrecorded counted source files (0 hits). */
export function computeCoverageTotals(
  lcovText: string,
  sourceFiles: readonly SourceFileSample[] = [],
): CoverageTotals {
  const totals: CoverageTotals = {
    linesFound: 0,
    linesHit: 0,
    functionsFound: 0,
    functionsHit: 0,
  };

  const recorded = addLcovRecord(totals, lcovText);

  for (const file of sourceFiles) {
    const path = normalizeSourcePath(file.path);
    if (!isCountedSourcePath(path) || recorded.has(path)) continue;
    const estimate = estimateUncoveredSource(file.source);
    totals.linesFound += estimate.lines;
    totals.functionsFound += estimate.functions;
  }

  return totals;
}

/**
 * Aggregates hit/found totals from coverage/lcov.info. Only package source
 * files under `packages/*\/src` are counted; unrecorded source files still add
 * their estimated executable lines/functions with 0 hits.
 */
export function collectCoverageTotals(): CoverageTotals {
  if (!existsSync(LCOV_FILE)) {
    console.error("❌ coverage/lcov.info not found. Run `bun run test:coverage` first.");
    process.exit(1);
  }

  const sourceFiles: SourceFileSample[] = [];
  for (const root of COUNTED_ROOTS) {
    const dir = resolve(ROOT_DIR, root);
    for (const file of walkFiles(dir, {
      extensions: [".ts", ".tsx"],
      skipDirs: ["__tests__", "node_modules", "dist"],
      skipFiles: ["test-setup.ts"],
    })) {
      const path = relative(ROOT_DIR, file).replace(/\\/g, "/");
      if (/\.(?:test|spec)\.(?:ts|tsx)$/.test(path) || path.endsWith(".d.ts")) continue;
      sourceFiles.push({ path, source: readFileSync(file, "utf-8") });
    }
  }

  return computeCoverageTotals(readFileSync(LCOV_FILE, "utf-8"), sourceFiles);
}
