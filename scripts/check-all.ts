/**
 * Runs every repository gate that is not lint, typecheck, test, or build, and reports all failures
 * at once. This list is the single source for CI, the pre-push hook, and contributors.
 *
 * Several gates read `dist/`, so run `bun run build` first.
 */
import { resolve } from "node:path";
import { runWithConcurrency } from "./lib/build-package";

const ROOT_DIR = resolve(import.meta.dirname, "..");

const GATES = [
  "check:gen",
  "check:rules:strict",
  "check:exports",
  "check:packages",
  "check:deps",
  "check:node-interop",
  "check:css-deps",
  "check:spacing",
  "check:motion",
  "check:color",
  "check:contrast",
  "check:tokens",
  "check:widths",
  "check:dogfood",
  "check:docs",
  "check:size",
] as const;

const failed: string[] = [];

await runWithConcurrency(GATES, 4, async (gate) => {
  const proc = Bun.spawn([process.execPath, "run", gate], {
    cwd: ROOT_DIR,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (exitCode === 0) {
    console.log(`✔ ${gate}`);
    return;
  }
  failed.push(gate);
  console.error(`✖ ${gate}\n${stdout}${stderr}`);
});

if (failed.length > 0) {
  console.error(`\n${failed.length}/${GATES.length} gates failed: ${failed.toSorted().join(", ")}`);
  process.exit(1);
}

console.log(`\nAll ${GATES.length} gates passed.`);
