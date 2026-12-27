import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";
import {
  collectModuleSpecifiers,
  resolveRelativeModule,
  resolveSelfSpecifier,
} from "./lib/module-graph";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const PACKAGES: ReadonlyArray<{ dir: string; prefix?: string }> = [
  { dir: "packages/core", prefix: "@punctul/core/" },
  { dir: "packages/primitives", prefix: "@punctul/primitives/" },
  { dir: "packages/shared", prefix: "@punctul/shared/" },
  { dir: "packages/tokens", prefix: "@punctul/tokens/" },
  { dir: "packages/cli" },
];

console.log("\n🔁 ShinUI Circular Dependency Check");
console.log("━".repeat(64));

let cycles = 0;

for (const { dir: pkgDir, prefix } of PACKAGES) {
  const srcDir = resolve(ROOT_DIR, pkgDir, "src");
  if (!existsSync(srcDir)) continue;

  const files = walkFiles(srcDir, {
    extensions: [".ts", ".tsx"],
    skipDirs: ["__tests__", "node_modules", "registry", "dist"],
  });
  const fileSet = new Set(files);
  const graph = new Map<string, string[]>();

  for (const file of files) {
    const edges: string[] = [];
    const content = readFileSync(file, "utf-8");
    for (const specifier of collectModuleSpecifiers(content)) {
      let resolved: string | null = null;
      if (specifier.startsWith(".")) {
        resolved = resolveRelativeModule(file, specifier);
      } else if (prefix && specifier.startsWith(prefix)) {
        resolved = resolveSelfSpecifier(srcDir, prefix, specifier);
      }
      if (resolved && fileSet.has(resolved)) edges.push(resolved);
    }
    graph.set(file, edges);
  }

  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  const visit = (node: string): void => {
    const status = state.get(node);
    if (status === "done") return;
    if (status === "visiting") {
      const cycleStart = stack.indexOf(node);
      const cycle = [...stack.slice(cycleStart), node].map((f) => relative(ROOT_DIR, f));
      console.error(`  ❌ ${cycle.join(" → ")}`);
      cycles += 1;
      return;
    }
    state.set(node, "visiting");
    stack.push(node);
    for (const next of graph.get(node) ?? []) visit(next);
    stack.pop();
    state.set(node, "done");
  };

  for (const file of files) visit(file);
}

// Package-level dependency graph (catches cycles across workspace manifests).
interface Manifest {
  name?: string;
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

const nameToDir = new Map<string, string>();
const manifests = new Map<string, Manifest>();
for (const { dir } of PACKAGES) {
  const manifestPath = resolve(ROOT_DIR, dir, "package.json");
  if (!existsSync(manifestPath)) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as Manifest;
  if (typeof manifest.name === "string") nameToDir.set(manifest.name, dir);
  manifests.set(dir, manifest);
}

const packageGraph = new Map<string, string[]>();
for (const { dir } of PACKAGES) {
  const manifest = manifests.get(dir);
  if (!manifest) continue;
  const deps = {
    ...manifest.dependencies,
    ...manifest.optionalDependencies,
    ...manifest.peerDependencies,
  };
  const edges: string[] = [];
  for (const depName of Object.keys(deps)) {
    const target = nameToDir.get(depName);
    if (target && target !== dir) edges.push(target);
  }
  packageGraph.set(dir, edges);
}

const packageState = new Map<string, "visiting" | "done">();
const packageStack: string[] = [];
const visitPackage = (node: string): void => {
  const status = packageState.get(node);
  if (status === "done") return;
  if (status === "visiting") {
    const cycleStart = packageStack.indexOf(node);
    console.error(`  ❌ ${[...packageStack.slice(cycleStart), node].join(" → ")}`);
    cycles += 1;
    return;
  }
  packageState.set(node, "visiting");
  packageStack.push(node);
  for (const next of packageGraph.get(node) ?? []) visitPackage(next);
  packageStack.pop();
  packageState.set(node, "done");
};
for (const dir of packageGraph.keys()) visitPackage(dir);

console.log("━".repeat(64));

if (cycles > 0) {
  console.error(`\n❌ Found ${cycles} circular import path(s).\n`);
  process.exit(1);
}
console.log("\n🎉 No circular imports across package sources or package manifests.\n");
