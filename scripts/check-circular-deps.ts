import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";
import { collectModuleSpecifiers, resolveRelativeModule } from "./lib/module-graph";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const PACKAGE_DIRS = ["packages/core", "packages/primitives", "packages/shared", "packages/cli"];

console.log("\n🔁 ShinUI Circular Dependency Check");
console.log("━".repeat(64));

let cycles = 0;

for (const pkgDir of PACKAGE_DIRS) {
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
      if (!specifier.startsWith(".")) continue;
      const resolved = resolveRelativeModule(file, specifier);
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

console.log("━".repeat(64));

if (cycles > 0) {
  console.error(`\n❌ Found ${cycles} circular import path(s).\n`);
  process.exit(1);
}
console.log("\n🎉 No circular imports across package sources.\n");
