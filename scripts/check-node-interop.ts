import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

interface Manifest {
  name: string;
  exports?: Record<string, unknown>;
}

const ROOT_DIR = resolve(import.meta.dirname, "..");
const PACKAGES = ["packages/shared", "packages/primitives", "packages/core", "packages/tokens"];

interface Target {
  specifier: string;
  condition: "import" | "require";
  cwd: string;
}

const targets: Target[] = [];

for (const pkgDir of PACKAGES) {
  const manifestPath = resolve(ROOT_DIR, pkgDir, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as Manifest;
  const exports = manifest.exports ?? {};

  for (const [key, value] of Object.entries(exports)) {
    if (typeof value !== "object" || value === null) continue;
    const conditions = value as Record<string, unknown>;
    const specifier = key === "." ? manifest.name : `${manifest.name}/${key.replace(/^\.\//, "")}`;
    for (const condition of ["import", "require"] as const) {
      const target = conditions[condition];
      if (typeof target !== "string") continue;
      if (!existsSync(resolve(ROOT_DIR, pkgDir, target))) {
        console.error(`❌ ${specifier}: ${condition} target missing on disk: ${target}`);
        process.exit(1);
      }
      targets.push({ specifier, condition, cwd: resolve(ROOT_DIR, pkgDir) });
    }
  }
}

console.log("\n🔌 ShinUI Node ESM/CJS Interop Check");
console.log("━".repeat(64));

// Must run real Node explicitly: under `bun run`, `process.execPath` is the Bun
// binary, which would silently turn this into a Bun-compatibility check.
const NODE_BIN = "node";

const nodeVersion = spawnSync(NODE_BIN, ["--version"], { encoding: "utf-8" });
if (nodeVersion.error || nodeVersion.status !== 0) {
  console.error(
    `❌ Node is not available on PATH; the Node interop gate cannot run. (${nodeVersion.error?.message ?? nodeVersion.stderr?.trim()})`,
  );
  process.exit(1);
}
const nodeVersionLabel = nodeVersion.stdout.trim();

let failures = 0;

for (const { specifier, condition, cwd } of targets) {
  const code =
    condition === "import"
      ? `import(${JSON.stringify(specifier)}).then(() => console.log("ok"))`
      : `require(${JSON.stringify(specifier)}); console.log("ok")`;
  const result = spawnSync(NODE_BIN, ["-e", code], {
    cwd,
    encoding: "utf-8",
    timeout: 30_000,
  });
  const ok = result.status === 0 && result.stdout.trim().endsWith("ok");
  if (!ok) {
    failures += 1;
    console.error(`❌ ${specifier} (${condition})`);
    console.error(
      `   ${(result.stderr || result.stdout).trim().split("\n").slice(0, 3).join("\n   ")}`,
    );
  } else {
    console.log(`✅ ${specifier} (${condition})`);
  }
}

console.log("━".repeat(64));

if (failures > 0) {
  console.error(`\n❌ ${failures} interop target(s) failed on Node ${nodeVersionLabel}.\n`);
  process.exit(1);
}
console.log(
  `\n🎉 All ${targets.length} entrypoints load on Node ${nodeVersionLabel} (ESM + CJS).\n`,
);
