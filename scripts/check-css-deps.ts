import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { walkFiles } from "./lib/files";
import { collectReachableFiles } from "./lib/module-graph";

/**
 * Guards the per-component CSS contract:
 * every `shin-*` class emitted by a component (or its composed `@punctul/core`
 * dependencies) must have a matching rule in that component's built stylesheet
 * (`dist/<component>/style.css`).
 *
 * Run `bun run build` first; the check reads build output on purpose so it also
 * catches missing transitive CSS from composed components.
 */

const ROOT_DIR = resolve(import.meta.dirname, "..");
const SRC_DIR = resolve(ROOT_DIR, "packages/core/src");
const DIST_DIR = resolve(ROOT_DIR, "packages/core/dist");
const SHARED_CSS_FILES = [
  resolve(SRC_DIR, "styles/shared.css"),
  resolve(SRC_DIR, "styles/animations.css"),
];
const MENU_CSS_FILE = resolve(SRC_DIR, "utils/menu.css");

const CLASS_PATTERN = /\bshin-[a-z0-9]+(?:-[a-z0-9]+)*\b/g;
const SELECTOR_PATTERN = /\.(shin-[a-z0-9]+(?:-[a-z0-9]+)*)/g;

interface ClassUsage {
  files: Set<string>;
}

function stripComments(source: string): string {
  return source.replace(
    /("([^"\\]|\\.)*"|'([^'\\]|\\.)*')|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (_match, literal: string | undefined) => literal ?? "",
  );
}

function collectClasses(content: string): string[] {
  return [...stripComments(content).matchAll(CLASS_PATTERN)].map((match) => match[0] as string);
}

function collectSelectors(content: string): Set<string> {
  return new Set([...content.matchAll(SELECTOR_PATTERN)].map((match) => match[1] as string));
}

const sharedClasses = new Set<string>();
for (const file of SHARED_CSS_FILES) {
  if (!existsSync(file)) continue;
  for (const name of collectSelectors(readFileSync(file, "utf-8"))) {
    sharedClasses.add(name);
  }
}

const components = readdirSync(SRC_DIR).filter((dir) => {
  const full = resolve(SRC_DIR, dir);
  return (
    statSync(full).isDirectory() &&
    dir !== "styles" &&
    dir !== "utils" &&
    existsSync(resolve(full, "index.ts")) &&
    existsSync(resolve(full, `${dir}.css`))
  );
});

/**
 * Class → owning component(s), derived from each co-located stylesheet.
 * Classes with no rule anywhere are behavioural markers (consumer hooks,
 * animation handles, data-attribute helpers) and are intentionally skipped.
 */
const classOwners = new Map<string, Set<string>>();
for (const component of components) {
  const css = readFileSync(resolve(SRC_DIR, component, `${component}.css`), "utf-8");
  for (const name of collectSelectors(css)) {
    const owners = classOwners.get(name) ?? new Set<string>();
    owners.add(component);
    classOwners.set(name, owners);
  }
}
if (existsSync(MENU_CSS_FILE)) {
  for (const name of collectSelectors(readFileSync(MENU_CSS_FILE, "utf-8"))) {
    const owners = classOwners.get(name) ?? new Set<string>();
    owners.add("menu-core");
    classOwners.set(name, owners);
  }
}

const errors: string[] = [];

for (const component of components) {
  const componentDir = resolve(SRC_DIR, component);
  const distCssPath = resolve(DIST_DIR, component, "style.css");

  if (!existsSync(distCssPath)) {
    errors.push(`${component}: missing dist/${component}/style.css — run \`bun run build\` first`);
    continue;
  }

  const distCss = readFileSync(distCssPath, "utf-8");
  const usages = new Map<string, ClassUsage>();
  const reachableFiles = new Set<string>();
  for (const file of walkFiles(componentDir, {
    extensions: [".ts", ".tsx"],
    skipDirs: ["__tests__", "node_modules", "dist"],
    skipHidden: false,
  })) {
    collectReachableFiles(file, {
      srcDir: SRC_DIR,
      followSelfPrefix: "@punctul/core/",
      seen: reachableFiles,
    });
  }

  for (const file of reachableFiles) {
    const relativePath = file.slice(ROOT_DIR.length + 1);
    for (const className of collectClasses(readFileSync(file, "utf-8"))) {
      if (sharedClasses.has(className) || !classOwners.has(className)) continue;
      const usage = usages.get(className) ?? { files: new Set<string>() };
      usage.files.add(relativePath);
      usages.set(className, usage);
    }
  }

  for (const [className, usage] of usages) {
    const selector = new RegExp(`\\.${className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
    if (selector.test(distCss)) continue;
    const owners = [...(classOwners.get(className) ?? [])].join(", ");
    const files = [...usage.files].join(", ");
    errors.push(
      `${component}: \`.${className}\` (owned by ${owners}) is emitted by ${files} but missing from dist/${component}/style.css`,
    );
  }
}

console.log("\n🧩 ShinUI CSS Dependency Check");
console.log("━".repeat(64));

if (errors.length > 0) {
  console.error("\n❌ Errors:");
  for (const message of errors) console.error(`   - ${message}`);
  console.error(
    "\n❌ CSS dependency check failed. Compose the owning component instead of emitting its class.\n",
  );
  process.exit(1);
}

console.log(
  `\n✅ All shin-* classes emitted by ${components.length} components resolve to their built CSS.\n`,
);
