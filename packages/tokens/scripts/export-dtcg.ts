import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDtcgTokens } from "../src/dtcg";
import { extractBaseTokens } from "../src/dtcg-css";

export function writeDtcgArtifact(pkgDir: string): { count: number; outFile: string } {
  const css = readFileSync(resolve(pkgDir, "src/tokens.css"), "utf-8");
  const variables = extractBaseTokens(css);
  const document = createDtcgTokens(variables);
  const outDir = resolve(pkgDir, "dist");
  mkdirSync(outDir, { recursive: true });
  const outFile = resolve(outDir, "tokens.dtcg.json");
  writeFileSync(outFile, `${JSON.stringify(document, null, 2)}\n`, "utf-8");
  return { count: Object.keys(variables).length, outFile };
}

if (import.meta.main) {
  const pkgDir = resolve(import.meta.dirname, "..");
  const { count, outFile } = writeDtcgArtifact(pkgDir);
  console.log(`Wrote ${count} tokens to ${outFile}`);
}
