import { chmodSync } from "node:fs";
import { resolve } from "node:path";
import { reexecWithoutSideEffectsIfNeeded } from "../../../scripts/lib/build-package";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const SRC_INDEX = resolve(PKG_DIR, "src/index.ts");
const OUT_DIR = resolve(PKG_DIR, "dist");

console.log("🔨 Building @punctul/cli binary...");

const buildResult = await Bun.build({
  entrypoints: [SRC_INDEX],
  outdir: OUT_DIR,
  target: "node",
  format: "esm",
  minify: true,
  banner: "#!/usr/bin/env node\n",
});

if (!buildResult.success) {
  console.error("❌ Build CLI failed:", buildResult.logs);
  process.exit(1);
}

// Make binary executable
chmodSync(resolve(OUT_DIR, "index.js"), 0o755);

console.log("✅ Successfully built @punctul/cli binary to dist/index.js");
