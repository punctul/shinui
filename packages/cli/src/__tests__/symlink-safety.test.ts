import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ejectItems } from "../commands/add";
import { initCommand } from "../commands/init";
import {
  DEFAULT_CONFIG,
  loadConfig,
  resolveAliases,
  resolveWithin,
  saveConfig,
  saveTailwindCss,
} from "../utils/config";

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "shinui-symlink-")));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("CLI symlink containment", () => {
  test("rejects a symlinked lib/shinui directory escaping the project root", () => {
    const projectDir = makeTempDir();
    const outsideDir = makeTempDir();
    mkdirSync(join(projectDir, "lib"), { recursive: true });
    symlinkSync(outsideDir, join(projectDir, "lib/shinui"));

    expect(() => resolveAliases(DEFAULT_CONFIG, projectDir)).toThrow(/symlink escapes/i);
    expect(() => ejectItems(["tokens"], projectDir)).toThrow(/symlink escapes/i);
  });

  test("rejects existing and dangling symlinked shinui.json escaping the project root", () => {
    const projectDir = makeTempDir();
    const outsideDir = makeTempDir();
    const outsideFile = join(outsideDir, "outside.json");
    writeFileSync(outsideFile, JSON.stringify({ style: "default" }), "utf-8");

    symlinkSync(outsideFile, join(projectDir, "shinui.json"));
    expect(() => loadConfig(projectDir)).toThrow(/symlink escapes/i);
    expect(() => saveConfig(DEFAULT_CONFIG, projectDir)).toThrow(/symlink escapes/i);
    expect(() => saveTailwindCss("app/globals.css", projectDir)).toThrow(/symlink escapes/i);
    expect(() => initCommand(projectDir)).toThrow(/symlink escapes/i);

    rmSync(join(projectDir, "shinui.json"));
    symlinkSync(join(outsideDir, "missing.json"), join(projectDir, "shinui.json"));
    expect(() => loadConfig(projectDir)).toThrow(/symlink escapes/i);
    expect(() => initCommand(projectDir)).toThrow(/symlink escapes/i);
  });

  test("rejects a dangling relative symlink inside a symlinked parent directory", () => {
    const sandbox = makeTempDir();
    const projectDir = join(sandbox, "project");
    const outsideDir = join(sandbox, "outside");
    mkdirSync(projectDir, { recursive: true });
    mkdirSync(outsideDir, { recursive: true });
    symlinkSync(outsideDir, join(projectDir, "a"));
    symlinkSync("../pwned", join(outsideDir, "b"));

    expect(() => resolveWithin(projectDir, "a/b")).toThrow(/symlink escapes/i);
  });

  test("throws on symlink loops instead of falling through", () => {
    const projectDir = makeTempDir();
    symlinkSync(join(projectDir, "b"), join(projectDir, "a"));
    symlinkSync(join(projectDir, "a"), join(projectDir, "b"));

    expect(() => resolveWithin(projectDir, "a")).toThrow(/too many symbolic link levels/i);
  });
});
