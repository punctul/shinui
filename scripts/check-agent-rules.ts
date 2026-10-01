import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

/**
 * Agent-rule drift gate.
 *
 * The rule files and active architecture docs must describe the APIs that
 * actually ship. Code must avoid the legacy React/TypeScript APIs banned by
 * Rules 01, 02, 04, and 07. This is intentionally a narrow, deterministic
 * check; behavior-specific rules stay with their existing gates.
 *
 * Report mode by default. Pass `--strict` to fail on findings.
 */

const ROOT = resolve(import.meta.dirname, "..");
const STRICT = process.argv.includes("--strict");

const ACTIVE_DOCS = [
  "AGENTS.md",
  "docs/agent-rules.md",
  "docs/architecture.md",
  "docs/component-hooks.md",
  "docs/css-naming.md",
  "docs/review-gates.md",
  "docs/tokens.md",
] as const;

interface Finding {
  file: string;
  line: number;
  text: string;
  hint: string;
}

const findings: Finding[] = [];

function stripCommentsPreserveLines(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, "");
}

function scan(
  file: string,
  hints: ReadonlyArray<{ pattern: RegExp; hint: string }>,
  stripComments = false,
): void {
  const raw = readFileSync(file, "utf-8");
  const source = stripComments ? stripCommentsPreserveLines(raw) : raw;
  const lines = source.split("\n");
  for (const [index, line] of lines.entries()) {
    for (const { pattern, hint } of hints) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) {
        findings.push({
          file: relative(ROOT, file),
          line: index + 1,
          text: line.trim(),
          hint,
        });
      }
    }
  }
}

const RULE_DOC_HINTS = [
  {
    pattern: /\buseThrottle\b/,
    hint: "useThrottle was removed from @punctul/primitives; describe the rAF/ref helper or useDebounce instead",
  },
  {
    pattern: /\buseSessionStorage\b/,
    hint: "useSessionStorage was removed; use useLocalStorage or the native sessionStorage API",
  },
  {
    pattern: /\buseFocusTrap\b/,
    hint: "useFocusTrap was removed; Modal/useDismiss own focus containment",
  },
  {
    pattern: /\buseCounter\b|\busePrevious\b|\buseSet\b|\buseIdle\b|\buseMutationObserver\b/,
    hint: "this hook was removed from the public primitives surface",
  },
  {
    pattern: /\buseOnlineStatus\b|\buseWindowSize\b|\buseEventListener\b|\buseViewTransition\b/,
    hint: "this hook was removed from the public primitives surface",
  },
  {
    pattern: /\bDialogContent\b|\bDrawerContent\b|@punctul\/core\/dialog|@punctul\/core\/drawer/,
    hint: "Dialog/Drawer were merged into @punctul/core/modal",
  },
  {
    pattern: /tailwind-merge|packages\/core\/src\/utils\/cn/,
    hint: "@punctul/shared/style cn is clsx-only; tailwind-merge is no longer a dependency",
  },
] as const;

for (const doc of ACTIVE_DOCS) {
  scan(resolve(ROOT, doc), RULE_DOC_HINTS);
}
for (const file of walkFiles(resolve(ROOT, ".agents/rules"), { extensions: [".md"] })) {
  scan(file, RULE_DOC_HINTS);
}

const CODE_HINTS = [
  { pattern: /\bforwardRef\b/, hint: "React 19: accept ref as a standard prop" },
  { pattern: /\bMutableRefObject\b/, hint: "React 19: use RefObject<T>" },
  { pattern: /\buseContext\b/, hint: "React 19: use use(Context)" },
  { pattern: /\buseFormState\s*\(/, hint: "React 19: use useActionState" },
  {
    pattern: /\b(?:export\s+)?(?:const\s+)?enum\s+/,
    hint: "TypeScript 7: use string literal unions or as const maps",
  },
  {
    pattern: /:\s*any\b|<\s*any\s*>|\bas\s+any\b|[,|&]\s*any\b|\bany\[\]/,
    hint: "Zero-any policy: use unknown or constrained generics",
  },
  { pattern: /!important\b/, hint: "Component CSS must not use !important" },
] as const;

for (const packageDir of [
  "packages/shared/src",
  "packages/tokens/src",
  "packages/primitives/src",
  "packages/core/src",
  "packages/cli/src",
]) {
  for (const file of walkFiles(resolve(ROOT, packageDir), {
    extensions: [".ts", ".tsx", ".css"],
    skipDirs: ["__tests__", "node_modules", "dist"],
  })) {
    scan(file, CODE_HINTS, true);
  }
}

if (findings.length > 0) {
  console.error(`check:rules — ${findings.length} finding(s)`);
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} — ${finding.hint}\n    ${finding.text}`);
  }
  if (STRICT) process.exit(1);
} else {
  console.log("check:rules — rule docs and banned APIs are in sync.");
}
