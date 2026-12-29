import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import {
  buildEsmEntry,
  fixDeclarationImports,
  prependUseClient,
  reexecWithoutSideEffectsIfNeeded,
  rewriteDeclarationSpecifiers,
  toCjsOutdir,
} from "../lib/build-package";

const TSC_BIN = resolve(import.meta.dirname, "../../node_modules/.bin/tsc");

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "shinui-build-pkg-"));
  tempDirs.push(dir);
  return dir;
}

function writeFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf-8");
}

async function runTsc(cwd: string): Promise<number> {
  const child = Bun.spawn([TSC_BIN, "-p", "tsconfig.json", "--pretty", "false"], {
    cwd,
    stdout: "pipe",
    stderr: "pipe",
  });
  const timer = setTimeout(() => child.kill(), 30_000);
  const code = await child.exited;
  clearTimeout(timer);
  return code;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("toCjsOutdir", () => {
  test("maps root and nested ESM outdirs into dist/cjs", () => {
    const pkgDir = "/repo/packages/core";
    expect(toCjsOutdir(pkgDir, resolve(pkgDir, "dist"))).toBe(resolve(pkgDir, "dist/cjs"));
    expect(toCjsOutdir(pkgDir, resolve(pkgDir, "dist/button/interactive"))).toBe(
      resolve(pkgDir, "dist/cjs/button/interactive"),
    );
  });
});

describe("prependUseClient", () => {
  test("prepends directive when missing", () => {
    const dir = makeTempDir();
    const outPath = join(dir, "index.js");
    writeFileSync(outPath, "export const x = 1;\n", "utf-8");

    prependUseClient(outPath);

    expect(readFileSync(outPath, "utf-8")).toBe('"use client";\nexport const x = 1;\n');
  });

  test("is idempotent when directive is already present", () => {
    const dir = makeTempDir();
    const outPath = join(dir, "index.js");
    writeFileSync(outPath, '"use client";\nexport const x = 1;\n', "utf-8");

    prependUseClient(outPath);

    expect(readFileSync(outPath, "utf-8")).toBe('"use client";\nexport const x = 1;\n');
  });
});

describe("declaration specifier rewriting", () => {
  test("adds .js only to extensionless relative imports and exports", () => {
    const input = [
      'export * from "./dtcg";',
      'export * from "..";',
      'export * from ".";',
      'import type { X } from "../types";',
      'export declare const image: import("./nested").Image;',
      'export declare const pattern: import("..").ChartPattern;',
      'import "./foo.types";',
      'import "./side-effect";',
      'export * from "./styles.css";',
      'export * from "./data.json";',
      'export * from "./already.js";',
      'import { ReactNode } from "react";',
      "",
    ].join("\n");

    const output = rewriteDeclarationSpecifiers(input);

    expect(output).toContain('export * from "./dtcg.js";');
    expect(output).toContain('export * from "../index.js";');
    expect(output).toContain('export * from "./index.js";');
    expect(output).toContain('import type { X } from "../types.js";');
    expect(output).toContain('import("./nested.js").Image');
    expect(output).toContain('import("../index.js").ChartPattern');
    expect(output).toContain('import "./foo.types.js";');
    expect(output).toContain('import "./side-effect.js";');
    expect(output).toContain('export * from "./styles.css";');
    expect(output).toContain('export * from "./data.json";');
    expect(output).toContain('export * from "./already.js";');
    expect(output).toContain('from "react";');
    expect(rewriteDeclarationSpecifiers(output)).toBe(output);
  });

  test("fixDeclarationImports rewrites a dist tree idempotently", () => {
    const dir = makeTempDir();
    writeFile(join(dir, "index.d.ts"), 'export * from "./sub";\n');
    writeFile(join(dir, "sub/index.d.ts"), 'export * from "./inner";\n');
    writeFile(join(dir, "sub/inner.d.ts"), "export declare const value: number;\n");

    expect(fixDeclarationImports(dir)).toBe(2);
    expect(readFileSync(join(dir, "index.d.ts"), "utf-8")).toBe(
      'export * from "./sub/index.js";\n',
    );
    expect(readFileSync(join(dir, "sub/index.d.ts"), "utf-8")).toBe(
      'export * from "./inner.js";\n',
    );
    expect(fixDeclarationImports(dir)).toBe(0);
  });

  test("fixDeclarationImports makes declarations consumable under NodeNext", async () => {
    const dir = makeTempDir();
    const pkgDir = join(dir, "node_modules/fixture-pkg");
    writeFile(join(dir, "package.json"), '{"name":"consumer","type":"module"}\n');
    writeFile(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2023",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["index.ts"],
      }),
    );
    writeFile(
      join(dir, "index.ts"),
      'import { value } from "fixture-pkg";\nexport const n = value + 1;\n',
    );
    writeFile(
      join(pkgDir, "package.json"),
      JSON.stringify({
        name: "fixture-pkg",
        type: "module",
        exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } },
      }),
    );
    writeFile(join(pkgDir, "dist/index.d.ts"), 'export * from "./sub";\n');
    writeFile(join(pkgDir, "dist/sub/index.d.ts"), "export declare const value: number;\n");

    expect(await runTsc(dir)).not.toBe(0);
    fixDeclarationImports(join(pkgDir, "dist"));
    expect(await runTsc(dir)).toBe(0);
  });

  test("fixDeclarationImports rewrites bare parent imports for NodeNext", async () => {
    const dir = makeTempDir();
    const pkgDir = join(dir, "node_modules/fixture-pkg");
    writeFile(join(dir, "package.json"), '{"name":"consumer","type":"module"}\n');
    writeFile(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2023",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["index.ts"],
      }),
    );
    writeFile(
      join(dir, "index.ts"),
      'import { value, thing } from "fixture-pkg/sub";\nexport const out = { value, thing };\n',
    );
    writeFile(
      join(pkgDir, "package.json"),
      JSON.stringify({
        name: "fixture-pkg",
        type: "module",
        exports: {
          "./sub": { types: "./dist/sub/index.d.ts", import: "./dist/sub/index.js" },
        },
      }),
    );
    writeFile(
      join(pkgDir, "dist/index.d.ts"),
      "export declare const value: number;\nexport interface Thing { id: string; }\n",
    );
    writeFile(
      join(pkgDir, "dist/sub/index.d.ts"),
      'export * from "..";\nexport declare const thing: import("..").Thing;\n',
    );

    expect(await runTsc(dir)).not.toBe(0);
    fixDeclarationImports(join(pkgDir, "dist"));
    expect(readFileSync(join(pkgDir, "dist/sub/index.d.ts"), "utf-8")).toBe(
      'export * from "../index.js";\nexport declare const thing: import("../index.js").Thing;\n',
    );
    expect(await runTsc(dir)).toBe(0);
  });
});

describe("buildEsmEntry", () => {
  test("emits no external source map", async () => {
    const dir = makeTempDir();
    const entry = join(dir, "src/index.ts");
    const outdir = join(dir, "dist");
    writeFile(entry, "export const answer = 42;\n");

    await buildEsmEntry({ entry, outdir, external: [] });

    expect(existsSync(join(outdir, "index.js"))).toBe(true);
    expect(existsSync(join(outdir, "index.js.map"))).toBe(false);
    expect(readFileSync(join(outdir, "index.js"), "utf-8")).not.toContain("sourceMappingURL");
  });
});

describe("reexecWithoutSideEffectsIfNeeded", () => {
  test("is a no-op on Bun >= 1.4.1", () => {
    const rawManifest = '{\n  "name": "fixture",\n  "sideEffects": false\n}\n';
    const markerPath = join(tmpdir(), `shinui-marker-${Date.now()}.txt`);
    const dir = makeTempDir();
    const manifestPath = join(dir, "package.json");
    const scriptPath = join(dir, "build.ts");
    writeFileSync(manifestPath, rawManifest, "utf-8");
    writeFileSync(
      scriptPath,
      `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(markerPath)}, "ran");`,
      "utf-8",
    );

    const reexeced = reexecWithoutSideEffectsIfNeeded(dir, scriptPath, "1.4.5");
    expect(reexeced).toBe(false);
    expect(readFileSync(manifestPath, "utf-8")).toBe(rawManifest);
  });

  test("re-execs without sideEffects on Bun 1.3.14 and restores exact manifest bytes", () => {
    const rawManifest =
      '{\n  "name": "fixture",\n  "version": "1.0.0",\n  "sideEffects": [\n    "**/*.css"\n  ]\n}\n';
    const observedPath = join(tmpdir(), `shinui-observed-${Date.now()}.json`);
    const dir = makeTempDir();
    const manifestPath = join(dir, "package.json");
    const scriptPath = join(dir, "build.ts");
    writeFileSync(manifestPath, rawManifest, "utf-8");
    writeFileSync(
      scriptPath,
      [
        'import { readFileSync, writeFileSync } from "node:fs";',
        'const pkg = JSON.parse(readFileSync("package.json", "utf-8")) as Record<string, unknown>;',
        `writeFileSync(${JSON.stringify(observedPath)}, JSON.stringify({ hasSideEffects: "sideEffects" in pkg, env: process.env.SHINUI_SKIP_SIDE_EFFECTS_WORKAROUND }));`,
      ].join("\n"),
      "utf-8",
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
    const dir = makeTempDir();
    const manifestPath = join(dir, "package.json");
    const scriptPath = join(dir, "build.ts");
    writeFileSync(manifestPath, rawManifest, "utf-8");
    writeFileSync(scriptPath, "process.exit(2);", "utf-8");

    expect(() => reexecWithoutSideEffectsIfNeeded(dir, scriptPath, "1.3.14")).toThrow(
      /exit code 2/,
    );
    expect(readFileSync(manifestPath, "utf-8")).toBe(rawManifest);
  });
});
