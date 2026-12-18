import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reexecWithoutSideEffectsIfNeeded } from "../lib/build-package";

const tempDirs: string[] = [];

function createFixturePkg(rawManifest: string, scriptBody: string) {
  const dir = mkdtempSync(join(tmpdir(), "shinui-build-pkg-"));
  tempDirs.push(dir);
  const manifestPath = join(dir, "package.json");
  const scriptPath = join(dir, "build.ts");
  writeFileSync(manifestPath, rawManifest, "utf-8");
  writeFileSync(scriptPath, scriptBody, "utf-8");
  return { dir, manifestPath, scriptPath };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("reexecWithoutSideEffectsIfNeeded", () => {
  test("is a no-op on Bun >= 1.4.1", () => {
    const rawManifest = '{\n  "name": "fixture",\n  "sideEffects": false\n}\n';
    const markerPath = join(tmpdir(), `shinui-marker-${Date.now()}.txt`);
    const { dir, manifestPath, scriptPath } = createFixturePkg(
      rawManifest,
      `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(markerPath)}, "ran");`,
    );

    const reexeced = reexecWithoutSideEffectsIfNeeded(dir, scriptPath, "1.4.5");
    expect(reexeced).toBe(false);
    expect(readFileSync(manifestPath, "utf-8")).toBe(rawManifest);
  });

  test("re-execs without sideEffects on Bun 1.3.14 and restores exact manifest bytes", () => {
    const rawManifest =
      '{\n  "name": "fixture",\n  "version": "1.0.0",\n  "sideEffects": [\n    "**/*.css"\n  ]\n}\n';
    const observedPath = join(tmpdir(), `shinui-observed-${Date.now()}.json`);
    const { dir, manifestPath, scriptPath } = createFixturePkg(
      rawManifest,
      [
        'import { readFileSync, writeFileSync } from "node:fs";',
        'const pkg = JSON.parse(readFileSync("package.json", "utf-8")) as Record<string, unknown>;',
        `writeFileSync(${JSON.stringify(observedPath)}, JSON.stringify({ hasSideEffects: "sideEffects" in pkg, env: process.env.SHINUI_SKIP_SIDE_EFFECTS_WORKAROUND }));`,
      ].join("\n"),
    );

    try {
      const reexeced = reexecWithoutSideEffectsIfNeeded(dir, scriptPath, "1.3.14");
      expect(reexeced).toBe(true);
      expect(readFileSync(manifestPath, "utf-8")).toBe(rawManifest);

      const observed = JSON.parse(readFileSync(observedPath, "utf-8")) as {
        hasSideEffects: boolean;
        env: string;
      };
      expect(observed).toEqual({ hasSideEffects: false, env: "1" });
    } finally {
      rmSync(observedPath, { force: true });
    }
  });

  test("restores exact manifest bytes even when child exits non-zero", () => {
    const rawManifest = '{\n  "name": "fixture",\n  "sideEffects": false\n}\n';
    const { dir, manifestPath, scriptPath } = createFixturePkg(rawManifest, "process.exit(2);");

    expect(() => reexecWithoutSideEffectsIfNeeded(dir, scriptPath, "1.3.14")).toThrow(
      /exit code 2/,
    );
    expect(readFileSync(manifestPath, "utf-8")).toBe(rawManifest);
  });
});
