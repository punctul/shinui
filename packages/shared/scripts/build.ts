import { resolve } from "node:path";
import { buildSubpathPackage } from "../../../scripts/lib/build-package";

const PKG_DIR = resolve(import.meta.dirname, "..");
const external = ["react", "react-dom", "clsx"];

const count = await buildSubpathPackage({
  pkgDir: PKG_DIR,
  external,
  skipUnderscoreDirs: true,
});
console.log(`✅ Built @punctul/shared ESM & CJS (${count} entrypoints) successfully!`);
