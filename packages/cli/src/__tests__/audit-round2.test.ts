import { afterEach, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initCommand } from "../commands/init";
import { runCLI } from "../index";
import {
  getRegistryItem,
  listRegistryItems,
  type RegistryItem,
  resolveDependencies,
} from "../registry/registry";
import { isPathWithin, resolveWithin } from "../utils/config";
import { normalizeImports } from "../utils/normalize";

afterEach(() => {
  process.exitCode = 0;
});

function withTempDir(prefix: string, fn: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("init stylesheet linking", () => {
  test("does not treat unrelated token stylesheets as the generated import", () => {
    withTempDir("shinui-import-match-", (dir) => {
      mkdirSync(join(dir, "app"), { recursive: true });
      const cssPath = join(dir, "app/globals.css");
      writeFileSync(
        cssPath,
        '@import "tailwindcss";\n@import "./tokens.css";\n@import "./my-tokens.css";\n',
        "utf-8",
      );

      initCommand(dir);
      const css = readFileSync(cssPath, "utf-8");
      expect(css).toContain('@import "../styles/tokens.css";');
      expect(css).toContain('@import "../styles/base.css";');
      expect(css).toContain('@import "./my-tokens.css";');

      initCommand(dir);
      expect(readFileSync(cssPath, "utf-8")).toBe(css);
    });
  });

  test("recognizes unquoted url() imports of the generated stylesheets", () => {
    withTempDir("shinui-url-import-", (dir) => {
      mkdirSync(join(dir, "app"), { recursive: true });
      const cssPath = join(dir, "app/globals.css");
      writeFileSync(
        cssPath,
        "@import url(../styles/tokens.css);\n@import url(../styles/base.css);\nbody { color: red; }\n",
        "utf-8",
      );

      initCommand(dir);
      const css = readFileSync(cssPath, "utf-8");
      expect(css.match(/styles\/tokens\.css/g)?.length).toBe(1);
      expect(css.match(/styles\/base\.css/g)?.length).toBe(1);
    });
  });

  test("does not probe fallback stylesheets when an existing config sets a missing custom path", () => {
    withTempDir("shinui-missing-custom-css-", (dir) => {
      mkdirSync(join(dir, "app"), { recursive: true });
      mkdirSync(join(dir, "src/app"), { recursive: true });
      const appCss = join(dir, "app/globals.css");
      const srcCss = join(dir, "src/app/globals.css");
      writeFileSync(appCss, "app-original\n", "utf-8");
      writeFileSync(srcCss, "src-original\n", "utf-8");
      writeFileSync(
        join(dir, "shinui.json"),
        JSON.stringify({
          style: "default",
          tailwind: { css: "custom/missing.css" },
          aliases: {
            components: "@/components/shinui",
            hooks: "@/hooks/shinui",
            utils: "@/lib/utils",
          },
        }),
        "utf-8",
      );

      initCommand(dir);
      expect(readFileSync(appCss, "utf-8")).toBe("app-original\n");
      expect(readFileSync(srcCss, "utf-8")).toBe("src-original\n");
      const config = JSON.parse(readFileSync(join(dir, "shinui.json"), "utf-8"));
      expect(config.tailwind.css).toBe("custom/missing.css");
    });
  });

  test("updates an existing config's tailwind.css without dropping unknown fields", () => {
    withTempDir("shinui-fallback-config-", (dir) => {
      mkdirSync(join(dir, "src/app"), { recursive: true });
      const cssPath = join(dir, "src/app/globals.css");
      writeFileSync(cssPath, '@import "tailwindcss";\n', "utf-8");
      writeFileSync(
        join(dir, "shinui.json"),
        JSON.stringify({
          style: "default",
          customField: { keep: true },
          aliases: {
            components: "@/components/shinui",
            hooks: "@/hooks/shinui",
            utils: "@/lib/utils",
          },
        }),
        "utf-8",
      );

      initCommand(dir);
      expect(readFileSync(cssPath, "utf-8")).toContain('@import "../../styles/tokens.css";');
      const config = JSON.parse(readFileSync(join(dir, "shinui.json"), "utf-8"));
      expect(config.tailwind.css).toBe("src/app/globals.css");
      expect(config.customField).toEqual({ keep: true });
    });
  });
});

describe("normalizeImports re-exports and root shared imports", () => {
  test("rewrites multi-line, type-mixed, export-from, and export-star statements", () => {
    const source = [
      "export {",
      "  useForm,",
      "  type UseFormReturn,",
      '} from "@punctul/primitives/form";',
      'export type { UseFormReturn } from "@punctul/primitives/form";',
      'export * from "@punctul/core/button";',
      'export * from "@punctul/shared/math";',
    ].join("\n");

    const result = normalizeImports(source);
    expect(result).toContain('export { useForm } from "@/hooks/shinui/use-form";');
    expect(result).toContain('export { type UseFormReturn } from "@/hooks/shinui/use-form-types";');
    expect(result).toContain('export type { UseFormReturn } from "@/hooks/shinui/use-form-types";');
    expect(result).toContain('export * from "@/components/shinui/button";');
    expect(result).toContain('export * from "@/lib/shinui/math";');
    expect(result).not.toContain("@punctul/");
  });

  test("throws on bare root @punctul/shared imports", () => {
    expect(() => normalizeImports('import { getLinearScale } from "@punctul/shared";')).toThrow(
      /@punctul\/shared/,
    );
  });
});

describe("registry dependency resolution", () => {
  test("throws when a transitive registry dependency is missing", () => {
    const parent: RegistryItem = {
      name: "parent",
      type: "component",
      description: "",
      dependencies: [],
      registryDependencies: ["ghost"],
      files: [],
    };
    expect(() =>
      resolveDependencies(["parent"], (name) => (name === "parent" ? parent : null)),
    ).toThrow(/ghost/);
  });

  test("current registry has no unresolved dependencies", () => {
    for (const item of listRegistryItems()) {
      for (const dep of item.registryDependencies) {
        expect(getRegistryItem(dep)).not.toBeNull();
      }
    }
  });
});

describe("isPathWithin", () => {
  test("compares Windows paths case-insensitively with a separator boundary", () => {
    expect(isPathWithin("C:\\proj", "c:\\proj\\src\\a.ts", "win32")).toBe(true);
    expect(isPathWithin("c:\\PROJ", "C:\\Proj\\a.ts", "win32")).toBe(true);
    expect(isPathWithin("C:\\proj", "C:\\project\\a.ts", "win32")).toBe(false);
    expect(isPathWithin("C:\\proj", "C:\\Windows\\System32", "win32")).toBe(false);
  });

  test("keeps posix paths case-sensitive and rejects siblings", () => {
    expect(isPathWithin("/proj", "/proj/src/a.ts", "linux")).toBe(true);
    expect(isPathWithin("/proj", "/Proj/src/a.ts", "linux")).toBe(false);
    expect(isPathWithin("/proj", "/project/a.ts", "linux")).toBe(false);
  });

  test("resolveWithin rejects symlinks escaping the target directory", () => {
    withTempDir("shinui-symlink-base-", (base) => {
      withTempDir("shinui-symlink-outside-", (outside) => {
        symlinkSync(outside, join(base, "styles"));
        expect(() => resolveWithin(base, "styles/tokens.css")).toThrow(/symlink escapes/i);
      });
    });
  });

  test("resolveWithin rejects dangling symlinks escaping the target directory", () => {
    withTempDir("shinui-dangling-base-", (base) => {
      withTempDir("shinui-dangling-outside-", (outside) => {
        const outsideFile = join(outside, "evil.ts");
        symlinkSync(outsideFile, join(base, "evil.ts"));
        expect(() => resolveWithin(base, "evil.ts")).toThrow(
          /escapes target directory|symlink escapes/i,
        );
        expect(existsSync(outsideFile)).toBe(false);
        expect(resolveWithin(base, "lib/new-file.ts")).toBe(join(base, "lib/new-file.ts"));
      });
    });
  });
});

describe("CLI entrypoint", () => {
  test("runCLI parses arguments and sets failure exit codes", () => {
    const logs: string[] = [];
    const errors: string[] = [];
    const originalLog = console.log;
    const originalError = console.error;
    console.log = (...args: unknown[]) => {
      logs.push(args.map(String).join(" "));
    };
    console.error = (...args: unknown[]) => {
      errors.push(args.map(String).join(" "));
    };
    try {
      process.exitCode = 0;
      runCLI(["--version"]);
      expect(logs.at(-1)).toMatch(/^v\d+\.\d+\.\d+/);
      expect(process.exitCode).toBe(0);

      runCLI(["--help"]);
      expect(logs.at(-1)).toContain("USAGE:");
      runCLI([]);
      expect(logs.at(-1)).toContain("USAGE:");

      process.exitCode = 0;
      runCLI(["unknown-command"]);
      expect(process.exitCode).toBe(1);
      expect(errors.at(-1)).toContain("Unknown command");

      process.exitCode = 0;
      runCLI(["--not-a-real-flag"]);
      expect(process.exitCode).toBe(1);

      process.exitCode = 0;
      runCLI(["add"]);
      expect(process.exitCode).toBe(1);

      process.exitCode = 0;
      runCLI(["list"]);
      expect(logs.some((line) => line.includes("Available ShinUI"))).toBe(true);

      process.exitCode = 0;
      runCLI(["diff", "does-not-exist"]);
      expect(process.exitCode).toBe(1);
    } finally {
      console.log = originalLog;
      console.error = originalError;
    }
  });
});
