import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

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

const grouped = new Map<string, Target[]>();
let totalTargets = 0;

for (const pkgDir of PACKAGES) {
  const manifestPath = resolve(ROOT_DIR, pkgDir, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as Manifest;
  const exports = manifest.exports ?? {};
  const cwd = resolve(ROOT_DIR, pkgDir);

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
      const batchKey = `${pkgDir}::${condition}`;
      const list = grouped.get(batchKey) ?? [];
      list.push({ specifier, condition, cwd });
      grouped.set(batchKey, list);
      totalTargets += 1;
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

for (const targets of grouped.values()) {
  const first = targets[0];
  if (!first) continue;
  const specifiers = targets.map((t) => t.specifier);
  const script =
    first.condition === "import"
      ? `
const specs = ${JSON.stringify(specifiers)};
const results = [];
for (const s of specs) {
  try { await import(s); results.push({ s, ok: true }); }
  catch (e) { results.push({ s, ok: false, err: String(e && e.stack || e).split("\\n").slice(0, 3).join("\\n   ") }); }
}
console.log("__SHINUI_INTEROP__" + JSON.stringify(results));
`
      : `
const specs = ${JSON.stringify(specifiers)};
const results = [];
for (const s of specs) {
  try { require(s); results.push({ s, ok: true }); }
  catch (e) { results.push({ s, ok: false, err: String(e && e.stack || e).split("\\n").slice(0, 3).join("\\n   ") }); }
}
console.log("__SHINUI_INTEROP__" + JSON.stringify(results));
`;

  const args =
    first.condition === "import" ? ["--input-type=module", "-e", script] : ["-e", script];
  const result = spawnSync(NODE_BIN, args, {
    cwd: first.cwd,
    encoding: "utf-8",
    timeout: 60_000,
  });

  const markerLine = result.stdout
    .split("\n")
    .find((line) => line.startsWith("__SHINUI_INTEROP__"));
  if (result.status !== 0 || !markerLine) {
    failures += targets.length;
    console.error(`❌ Batch failed (${first.condition} in ${first.cwd})`);
    console.error(
      `   ${(result.stderr || result.stdout).trim().split("\n").slice(0, 5).join("\n   ")}`,
    );
    continue;
  }

  const parsed = JSON.parse(markerLine.slice("__SHINUI_INTEROP__".length)) as Array<{
    s: string;
    ok: boolean;
    err?: string;
  }>;

  for (const item of parsed) {
    if (item.ok) {
      console.log(`✅ ${item.s} (${first.condition})`);
    } else {
      failures += 1;
      console.error(`❌ ${item.s} (${first.condition})`);
      if (item.err) console.error(`   ${item.err}`);
    }
  }
}

const cliBinEntry = resolve(ROOT_DIR, "packages/cli/dist/bin.js");
const cliLibEntry = resolve(ROOT_DIR, "packages/cli/dist/index.js");
if (!existsSync(cliBinEntry) || !existsSync(cliLibEntry)) {
  failures += 1;
  console.error("❌ packages/cli/dist/{index,bin}.js missing — run `bun run build` first");
} else {
  for (const flag of ["--help", "--version"] as const) {
    const result = spawnSync(NODE_BIN, [cliBinEntry, flag], {
      cwd: ROOT_DIR,
      encoding: "utf-8",
      timeout: 30_000,
    });
    const out = result.stdout.trim();
    const versionOk = flag !== "--version" || (/^v\d+\.\d+\.\d+/.test(out) && out !== "v0.0.0");
    if (result.status === 0 && versionOk) {
      console.log(`✅ shinui ${flag} (node cli)`);
    } else {
      failures += 1;
      console.error(
        `❌ shinui ${flag} failed (status=${String(result.status ?? result.error?.message)}, stdout=${JSON.stringify(out)})`,
      );
      const stderr = (result.stderr || "").trim();
      if (stderr) console.error(`   ${stderr.split("\n").slice(0, 5).join("\n   ")}`);
    }
  }

  const importCheck = spawnSync(
    NODE_BIN,
    [
      "--input-type=module",
      "-e",
      `import { runCLI } from ${JSON.stringify(pathToFileURL(cliLibEntry).href)}; if (typeof runCLI !== "function") process.exit(1);`,
    ],
    { cwd: ROOT_DIR, encoding: "utf-8", timeout: 30_000 },
  );
  if (importCheck.status === 0 && importCheck.stdout.trim() === "") {
    console.log("✅ shinui (ESM import is side-effect free)");
  } else {
    failures += 1;
    console.error(
      `❌ shinui ESM import side-effect check failed (status=${String(importCheck.status)}, stdout=${JSON.stringify(importCheck.stdout.trim())})`,
    );
  }
}

console.log("━".repeat(64));

if (failures > 0) {
  console.error(`\n❌ ${failures} interop target(s) failed on Node ${nodeVersionLabel}.\n`);
  process.exit(1);
}
console.log(
  `\n🎉 All ${totalTargets} entrypoints load on Node ${nodeVersionLabel} (ESM + CJS), CLI runs.\n`,
);
