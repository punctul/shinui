import { expect, test } from "bun:test";
import { resolve } from "node:path";

test("committed core manifests match the generator", () => {
  const result = Bun.spawnSync(
    [process.execPath, resolve(import.meta.dirname, "../gen-core-manifests.ts"), "--check"],
    { stdout: "pipe", stderr: "pipe" },
  );
  expect(result.stderr.toString()).toBe("");
  expect(result.exitCode).toBe(0);
});
