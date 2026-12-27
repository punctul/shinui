import { chmodSync } from "node:fs";
import { resolve } from "node:path";
import { reexecWithoutSideEffectsIfNeeded, SAFE_MINIFY } from "../../../scripts/lib/build-package";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const SRC_INDEX = resolve(PKG_DIR, "src/index.ts");
const SRC_BIN = resolve(PKG_DIR, "src/bin.ts");
const OUT_DIR = resolve(PKG_DIR, "dist");

console.log("🔨 Building @punctul/cli library & binary...");

const [libResult, binResult] = await Promise.all([
  Bun.build({
    entrypoints: [SRC_INDEX],
    outdir: OUT_DIR,
    target: "node",
    format: "esm",
    minify: SAFE_MINIFY,
  }),
  Bun.build({
    entrypoints: [SRC_BIN],
    outdir: OUT_DIR,
    target: "node",
    format: "esm",
    minify: SAFE_MINIFY,
    banner: "#!/usr/bin/env node\n",
  }),
]);

if (!libResult.success) {
  console.error("❌ Build CLI library failed:", libResult.logs);
  process.exit(1);
}
if (!binResult.success) {
  console.error("❌ Build CLI binary failed:", binResult.logs);
  process.exit(1);
}

// Make binary executable
chmodSync(resolve(OUT_DIR, "bin.js"), 0o755);

console.log("✅ Successfully built @punctul/cli to dist/index.js and dist/bin.js");
