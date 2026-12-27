import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SKILL_API = resolve(ROOT, "skills/shinui/references/api");

interface EvalCase {
  prompt: string;
  components: string[];
  imports: string[];
}

const CASES: EvalCase[] = [
  {
    prompt: "add a destructive confirmation dialog",
    components: ["alert-dialog", "button"],
    imports: ["@punctul/core/alert-dialog", "@punctul/core/button"],
  },
  {
    prompt: "build a sortable/filterable 2,000-row table",
    components: ["data-table"],
    imports: ["@punctul/core/table"],
  },
  {
    prompt: "build a Server Action form",
    components: ["form", "input", "button"],
    imports: ["@punctul/core/form", "@punctul/core/input", "@punctul/core/button"],
  },
  {
    prompt: "add a 24-hour line chart",
    components: ["line-chart", "chart"],
    imports: ["@punctul/core/line-chart", "@punctul/core/chart"],
  },
  {
    prompt: "build a searchable framework picker",
    components: ["combobox"],
    imports: ["@punctul/core/combobox"],
  },
];

function exportKeys(pkg: string): Set<string> {
  const manifest = JSON.parse(readFileSync(resolve(ROOT, pkg), "utf-8")) as {
    exports: Record<string, unknown>;
  };
  return new Set(Object.keys(manifest.exports).map((key) => key.replace(/^\.\//, "")));
}

const coreExports = exportKeys("packages/core/package.json");
const errors: string[] = [];

for (const testCase of CASES) {
  let combinedMarkdown = "";
  for (const slug of testCase.components) {
    const reference = resolve(SKILL_API, `component-${slug}.md`);
    if (!existsSync(reference)) {
      errors.push(`"${testCase.prompt}" expects component reference component-${slug}.md`);
      continue;
    }
    combinedMarkdown += `\n${readFileSync(reference, "utf-8")}`;
  }
  for (const specifier of testCase.imports) {
    const subpath = specifier.replace("@punctul/core/", "");
    if (!coreExports.has(subpath)) {
      errors.push(`"${testCase.prompt}" expects @punctul/core export "./${subpath}"`);
    }
    if (!combinedMarkdown.includes(specifier)) {
      errors.push(
        `"${testCase.prompt}" expects import "${specifier}" to appear in referenced skill markdown`,
      );
    }
  }
}

const guidance = [
  "skills/shinui/references/choose-component.md",
  "skills/shinui/references/rsc-client.md",
  "skills/shinui/references/recipes.md",
]
  .map((file) => readFileSync(resolve(ROOT, file), "utf-8"))
  .join("\n");
for (const expected of [
  "AlertDialog",
  "RangeSlider",
  "ToggleGroup",
  "useStickToBottom",
  "useSelection",
  "useFormReset",
]) {
  if (!guidance.includes(expected)) {
    errors.push(`hand-authored skill guidance is missing "${expected}"`);
  }
}

// Every documented core import in the guidance must resolve to a real export.
for (const match of guidance.matchAll(/@punctul\/core\/([a-z0-9-]+(?:\/[a-z0-9-]+)?)/g)) {
  const subpath = match[1];
  if (subpath && !coreExports.has(subpath)) {
    errors.push(`skill guidance references missing @punctul/core export "./${subpath}"`);
  }
}

if (errors.length > 0) {
  console.error("✖ Agent skill evaluation suite failed:");
  for (const error of errors) console.error(`  • ${error}`);
  process.exit(1);
}

console.log(
  `check:skill:eval — ${CASES.length} evaluation prompts resolve to valid components and exports.`,
);
