import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ejectItems } from "../commands/add";
import { initCommand } from "../commands/init";
import { DEFAULT_CONFIG, resolveAliases } from "../utils/config";

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "shinui-safety-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const read = (path: string) => readFileSync(join(dir, path), "utf-8");
const write = (path: string, text: string) => {
  mkdirSync(join(dir, path, ".."), { recursive: true });
  writeFileSync(join(dir, path), text);
};

describe("ejecting into an existing project", () => {
  test("follows tsconfig paths into src/", () => {
    write(
      "tsconfig.json",
      `{
  // Vite style
  "compilerOptions": { "paths": { "@/*": ["./src/*"], }, },
}`,
    );
    initCommand(dir);
    ejectItems(["button"], dir);
    expect(existsSync(join(dir, "src/components/shinui/button/Button.tsx"))).toBe(true);
    expect(existsSync(join(dir, "src/lib/utils.ts"))).toBe(true);
    expect(existsSync(join(dir, "components"))).toBe(false);
  });

  test("--overwrite never replaces the project's utils file", () => {
    const mine = "export function cn() {}\nexport const mine = 1;\n";
    write("lib/utils.ts", mine);
    ejectItems(["button"], dir, { overwrite: true });
    expect(read("lib/utils.ts")).toBe(mine);
  });

  test("installs helpers beside, not over, the project's own lib files", () => {
    write("lib/date.ts", "export const mine = 1;\n");
    ejectItems(["calendar"], dir);
    expect(read("lib/date.ts")).toBe("export const mine = 1;\n");
    expect(read("lib/shinui/date.ts")).toContain("Date arithmetic");
  });

  test("warns when an existing utils file has no value export named cn", () => {
    const log = spyOn(console, "log").mockImplementation(() => {});
    const cnWarnings = () =>
      log.mock.calls.filter((args) => /does not export "cn"/.test(args.join(" ")));
    try {
      for (const content of [
        "export type { cn } from './x';\n",
        "export { cn as classNames } from './x';\n",
        "export const other = 1;\n",
      ]) {
        log.mockClear();
        write("lib/utils.ts", content);
        ejectItems(["button"], dir);
        expect(cnWarnings()).toHaveLength(1);
      }
      log.mockClear();
      write("lib/utils.ts", "export { clsx as cn } from 'clsx';\n");
      ejectItems(["button"], dir);
      expect(cnWarnings()).toHaveLength(0);
    } finally {
      log.mockRestore();
    }
  });

  test("follows tsconfig.app.json baseUrl and ~/* paths", () => {
    write(
      "tsconfig.app.json",
      JSON.stringify({
        compilerOptions: {
          baseUrl: "packages/web",
          paths: { "~/*": ["./src/*"] },
        },
      }),
    );
    const resolved = resolveAliases(
      {
        ...DEFAULT_CONFIG,
        aliases: {
          components: "~/components/shinui",
          hooks: "~/hooks/shinui",
          utils: "~/lib/utils",
        },
      },
      dir,
    );
    expect(resolved.componentsDir).toBe(join(dir, "packages/web/src/components/shinui"));
    expect(resolved.utilsPath).toBe(join(dir, "packages/web/src/lib/utils"));
  });

  test("rejects bare aliases.utils root even when tsconfig maps @/* to ./src/*", () => {
    write("tsconfig.json", JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }));
    expect(() =>
      resolveAliases(
        {
          ...DEFAULT_CONFIG,
          aliases: { ...DEFAULT_CONFIG.aliases, utils: "@/" },
        },
        dir,
      ),
    ).toThrow(/aliases\.utils/);
  });
});
