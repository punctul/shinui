import { spawnSync } from "node:child_process";
import { watch } from "node:fs";
import { resolve } from "node:path";

/**
 * Local dev loop: builds packages in dependency order, then watches their src
 * trees and rebuilds the owning package plus every downstream package.
 *
 * Run the docs app separately: `bun run dev:docs`.
 */

const ROOT = resolve(import.meta.dirname, "..");

type Pkg = "tokens" | "shared" | "primitives" | "core";

const PACKAGES: readonly Pkg[] = ["tokens", "shared", "primitives", "core"];

/** Packages that must rebuild after a change in the keyed package. */
const DEPENDENTS: Record<Pkg, readonly Pkg[]> = {
  tokens: ["tokens", "shared", "primitives", "core"],
  shared: ["shared", "primitives", "core"],
  primitives: ["primitives", "core"],
  core: ["core"],
};

function buildPackage(pkg: Pkg): boolean {
  console.log(`\n🔨 Building @punctul/${pkg}…`);
  const result = spawnSync("bun", ["run", "--filter", `@punctul/${pkg}`, "build"], {
    cwd: ROOT,
    stdio: "inherit",
  });
  return result.status === 0;
}

function rebuild(pkgs: readonly Pkg[]): void {
  for (const pkg of pkgs) {
    if (!buildPackage(pkg)) {
      console.error(`❌ @punctul/${pkg} build failed — waiting for the next change.`);
      return;
    }
  }
  console.log("\n👀 Watching for changes…");
}

let running = false;
let queued = new Set<Pkg>();
let timer: ReturnType<typeof setTimeout> | null = null;

function flush(): void {
  if (running || queued.size === 0) return;
  running = true;
  const pending = new Set<Pkg>();
  for (const pkg of queued) {
    for (const dependent of DEPENDENTS[pkg]) pending.add(dependent);
  }
  queued = new Set();
  const ordered = PACKAGES.filter((pkg) => pending.has(pkg));
  try {
    rebuild(ordered);
  } finally {
    running = false;
    if (queued.size > 0) flush();
  }
}

function schedule(pkg: Pkg): void {
  queued.add(pkg);
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    flush();
  }, 150);
}

console.log("👀 ShinUI dev build — initial build…");
rebuild(PACKAGES);

for (const pkg of PACKAGES) {
  const srcDir = resolve(ROOT, "packages", pkg, "src");
  try {
    watch(srcDir, { recursive: true }, (_event, filename) => {
      if (!filename) return;
      if (filename.includes("__tests__") || filename.includes("dist")) return;
      if (!/\.(ts|tsx|css)$/.test(filename)) return;
      schedule(pkg);
    });
  } catch (error) {
    console.error(`⚠️  Cannot watch packages/${pkg}/src:`, error);
  }
}
