import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { type EjectResult, ejectItems } from "../commands/add";
import { getRegistryItem, listRegistryItems, resolveDependencies } from "../registry/registry";

/** Same specifier scan build-registry.ts and normalize.ts operate on. */
const MODULE_SPECIFIER_RE = /(\bfrom\s+|(?:^|[\s;}])import\s+)(["'])([^"']+)\2/g;

function collectSpecifiers(content: string): string[] {
  const specs: string[] = [];
  for (const match of content.matchAll(MODULE_SPECIFIER_RE)) {
    const spec = match[3];
    if (spec) specs.push(spec);
  }
  return specs;
}

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** npm package specifier shape (bare or scoped), i.e. a node_modules import. */
const PACKAGE_NAME_RE = /^(?:@[a-z0-9][a-z0-9-._~]*\/)?[a-z0-9][a-z0-9-._~]*$/i;

describe("ejection smoke", () => {
  let fixture: string;
  let result: EjectResult;

  beforeAll(() => {
    // components.json is a generated artifact; make sure it matches the
    // generator (run `bun run build:registry` / `bun run test` first).
    const useForm = getRegistryItem("use-form");
    if (!useForm?.exports) {
      throw new Error(
        "packages/cli/src/registry/components.json is stale: hook items are missing " +
          "their export map. Run `bun run build:registry` before `bun test`.",
      );
    }

    fixture = mkdtempSync(join(tmpdir(), "shinui-eject-smoke-"));
    // button pulls its nested button/interactive entry, use-form exercises the
    // hook flattening, menu-core/use-roving-focus/use-roving-registry all carry
    // a use-roving-focus module that used to collide when flattened.
    result = ejectItems(["button", "use-form", "menu-core", "use-roving-focus", "tabs"], fixture, {
      overwrite: true,
    });
  });

  afterAll(() => {
    if (fixture && existsSync(fixture)) {
      rmSync(fixture, { recursive: true, force: true });
    }
  });

  test("ejects button together with its nested interactive entry and base utils", () => {
    for (const file of [
      "Button.tsx",
      "interactive/ButtonInteractive.tsx",
      "button.css",
      "index.ts",
      "interactive/index.ts",
    ]) {
      expect(existsSync(join(fixture, "components/shinui/button", file))).toBe(true);
    }

    // button's registry deps (base, cn, tokens) are ejected too.
    expect(existsSync(join(fixture, "styles/base.css"))).toBe(true);
    expect(existsSync(join(fixture, "styles/shared.css"))).toBe(true);
    expect(existsSync(join(fixture, "styles/tokens.css"))).toBe(true);
    expect(existsSync(join(fixture, "lib/utils.ts"))).toBe(true);
    expect(existsSync(join(fixture, "lib/shinui/tokens.ts"))).toBe(true);
  });

  test("ejects use-form as flattened, namespaced hook modules", () => {
    for (const file of [
      "use-form.ts",
      "use-form-types.ts",
      "use-form-constraint-validation.ts",
      "use-form-standard-schema.ts",
    ]) {
      expect(existsSync(join(fixture, "hooks/shinui", file))).toBe(true);
    }

    // the bare internal name must not leak into the flat hooks directory
    expect(existsSync(join(fixture, "hooks/shinui/types.ts"))).toBe(false);

    const useForm = readFileSync(join(fixture, "hooks/shinui/use-form.ts"), "utf-8");
    expect(useForm).toContain('from "./use-form-types"');
    expect(useForm).toContain('from "./use-form-collect-form-errors"');
    expect(useForm).toContain('from "./use-form-standard-schema"');

    const collectFormErrors = readFileSync(
      join(fixture, "hooks/shinui/use-form-collect-form-errors.ts"),
      "utf-8",
    );
    expect(collectFormErrors).toContain('from "./use-form-constraint-validation"');
  });

  test("deduplicates cross-hook registry dependencies instead of copying duplicates", () => {
    expect(existsSync(join(fixture, "hooks/shinui/use-roving-focus.ts"))).toBe(true);
    expect(existsSync(join(fixture, "hooks/shinui/use-roving-registry-use-roving-focus.ts"))).toBe(
      false,
    );

    const menuCore = readFileSync(join(fixture, "lib/shinui/menu-core.tsx"), "utf-8");
    expect(menuCore).toContain('from "@/hooks/shinui/use-roving-registry"');

    const roving = readFileSync(join(fixture, "hooks/shinui/use-roving-registry.ts"), "utf-8");
    expect(roving).toContain('from "./use-roving-focus"');
    expect(getRegistryItem("use-roving-registry")?.registryDependencies).toContain(
      "use-roving-focus",
    );

    // modal and toast must depend on standalone prefers-reduced-motion, not use-form
    for (const overlay of ["modal", "toast"]) {
      const deps = resolveDependencies([overlay]).map((item) => item.name);
      expect(deps).toContain("prefers-reduced-motion");
      expect(deps).not.toContain("use-form");
    }

    // the registry never maps two files of one item to the same name
    for (const item of result.items) {
      const names = item.files.map((f) => f.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  test("never overwrites: every ejected file lands on a unique path", () => {
    const paths = result.files.map((f) => f.path);
    expect(paths.length).toBeGreaterThan(0);
    expect(new Set(paths).size).toBe(paths.length);

    // with --overwrite every record is a write, so collisions would surface
    // as two writes to the same path
    const written = result.files.filter((f) => f.status === "written");
    const writtenPaths = written.map((f) => f.path);
    expect(new Set(writtenPaths).size).toBe(writtenPaths.length);
  });

  test("ejected imports only reference @/ aliases, the ejected tree, or npm packages", () => {
    const sourceFiles = walk(fixture).filter((f) => /\.(ts|tsx)$/.test(f));
    expect(sourceFiles.length).toBeGreaterThan(0);

    for (const file of sourceFiles) {
      const content = readFileSync(file, "utf-8");
      // no framework imports survive (comments may still mention @punctul/)
      expect(content).not.toContain('from "@punctul/');
      expect(content).not.toContain("from '@punctul/");

      for (const spec of collectSpecifiers(content)) {
        expect(spec.startsWith("@punctul/")).toBe(false); // must be rewritten
        if (spec.startsWith("@/")) continue; // configured alias
        if (spec.startsWith(".")) {
          // relative imports must resolve inside the ejected tree
          const base = resolve(dirname(file), spec);
          const candidates = [
            base,
            `${base}.ts`,
            `${base}.tsx`,
            `${base}.css`,
            join(base, "index.ts"),
            join(base, "index.tsx"),
          ];
          const resolved = candidates.find((c) => existsSync(c) && statSync(c).isFile());
          expect(resolved).toBeDefined();
          expect(relative(fixture, resolve(resolved ?? "")).split(sep)[0]).not.toBe("..");
          continue;
        }
        expect(PACKAGE_NAME_RE.test(spec)).toBe(true); // node_modules import
      }
    }
  });

  test("registry export map matches the ejected hook file names", () => {
    for (const item of listRegistryItems()) {
      if (item.type !== "hook") continue;
      expect(item.exports).toBeDefined();
      const fileNames = new Set(item.files.map((f) => f.name));
      for (const target of Object.values(item.exports ?? {})) {
        expect(fileNames.has(target)).toBe(true);
      }
    }

    const exports = getRegistryItem("use-form")?.exports ?? {};
    expect(exports.useForm).toBe("use-form.ts");
    expect(exports.UseFormReturn).toBe("use-form-types.ts");
    expect(exports.getConstraintErrorMessage).toBe("use-form-constraint-validation.ts");
    expect(exports.validateWithSchema).toBe("use-form-standard-schema.ts");

    // rewritten imports point at exactly those file basenames
    const formLike = readFileSync(join(fixture, "hooks/shinui/use-form.ts"), "utf-8");
    expect(formLike).not.toContain('from "@punctul/');
    const tabs = readFileSync(join(fixture, "components/shinui/tabs/Tabs.tsx"), "utf-8");
    expect(tabs).toContain('from "@/hooks/shinui/use-roving-registry"');
    expect(tabs).not.toContain('from "@punctul/');
  });

  test("ejects the entire registry and passes tsc --noEmit", async () => {
    const fullFixture = mkdtempSync(join(tmpdir(), "shinui-full-eject-"));
    try {
      const allNames = listRegistryItems().map((item) => item.name);
      ejectItems(allNames, fullFixture, { overwrite: true });

      const repoRoot = resolve(import.meta.dirname, "../../../..");
      // Bun's isolated install splits runtime deps into packages/core and hoists
      // type packages to the repo root; the fixture needs both to typecheck.
      const fixtureNodeModules = join(fullFixture, "node_modules");
      mkdirSync(fixtureNodeModules);
      // Bun's isolated install splits deps across per-package and `.bun` roots;
      // link each one from wherever the current layout actually put it.
      const depRoots = [
        join(repoRoot, "node_modules"),
        join(repoRoot, "packages/core/node_modules"),
        join(repoRoot, "node_modules/.bun/node_modules"),
      ];
      for (const name of ["@types", "react", "react-dom", "@floating-ui", "clsx", "bun-types"]) {
        const source = depRoots.map((dir) => join(dir, name)).find(existsSync);
        if (!source) throw new Error(`ejection smoke: missing dependency ${name}`);
        symlinkSync(source, join(fixtureNodeModules, name), "dir");
      }
      writeFileSync(
        join(fullFixture, "tsconfig.json"),
        JSON.stringify(
          {
            compilerOptions: {
              target: "ES2023",
              module: "ESNext",
              moduleResolution: "bundler",
              jsx: "react-jsx",
              strict: true,
              noEmit: true,
              skipLibCheck: true,
              types: ["bun", "react", "react-dom"],
              paths: { "@/*": ["./*"] },
            },
            include: ["**/*.ts", "**/*.tsx"],
          },
          null,
          2,
        ),
        "utf-8",
      );

      const tsc = Bun.spawn(
        [
          process.execPath,
          join(repoRoot, "node_modules/typescript/bin/tsc"),
          "--noEmit",
          "-p",
          join(fullFixture, "tsconfig.json"),
        ],
        {
          cwd: repoRoot,
          stdin: "ignore",
          stdout: "pipe",
          stderr: "pipe",
        },
      );
      const killTimer = setTimeout(() => {
        tsc.kill();
      }, 60_000);
      try {
        const [stdout, stderr, exitCode] = await Promise.all([
          new Response(tsc.stdout).text(),
          new Response(tsc.stderr).text(),
          tsc.exited,
        ]);
        if (exitCode !== 0) {
          throw new Error(`tsc failed on full registry ejection:\n${stdout}\n${stderr}`);
        }
        expect(exitCode).toBe(0);
      } finally {
        clearTimeout(killTimer);
      }
    } finally {
      rmSync(fullFixture, { recursive: true, force: true });
    }
  });
});
