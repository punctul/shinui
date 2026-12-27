import { resolve } from "node:path";
import {
  buildCjsEntry,
  buildEsmEntry,
  reexecWithoutSideEffectsIfNeeded,
} from "../../../scripts/lib/build-package";
import { writeDtcgArtifact } from "./export-dtcg";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const entry = resolve(PKG_DIR, "src/index.ts");
const outdir = resolve(PKG_DIR, "dist");

await Promise.all([
  buildEsmEntry({ entry, outdir, external: [] }),
  buildCjsEntry({ entry, outdir, external: [] }),
]);

writeDtcgArtifact(PKG_DIR);

console.log("✅ Built @punctul/tokens ESM & CJS successfully!");
