import { resolve } from "node:path";
import {
  buildCjsEntry,
  buildEsmEntry,
  reexecWithoutSideEffectsIfNeeded,
} from "../../../scripts/lib/build-package";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const entry = resolve(PKG_DIR, "src/index.ts");
const outdir = resolve(PKG_DIR, "dist");

await buildEsmEntry({ entry, outdir, external: [] });
await buildCjsEntry({ entry, outdir, external: [] });

console.log("✅ Built @punctul/tokens ESM & CJS successfully!");
