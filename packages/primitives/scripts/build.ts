import { resolve } from "node:path";
import {
  buildSubpathPackage,
  reexecWithoutSideEffectsIfNeeded,
} from "../../../scripts/lib/build-package";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const external = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "@floating-ui/dom",
  "@punctul/shared",
  "@punctul/shared/constants",
  "@punctul/shared/dom",
  "@punctul/shared/math",
  "@punctul/shared/style",
  "@punctul/shared/date",
];

const count = await buildSubpathPackage({
  pkgDir: PKG_DIR,
  external,
  prependUseClient: true,
});
console.log(`✅ Built @punctul/primitives ESM & CJS (${count} entrypoints) successfully!`);
