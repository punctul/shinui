import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const STYLES_DIR = resolve(import.meta.dirname, "../styles");
const SRC_DIR = resolve(import.meta.dirname, "..");

const manifest = readFileSync(resolve(STYLES_DIR, "index.css"), "utf-8");
const imported = [...manifest.matchAll(/@import\s+"([^"]+)";/g)]
  .map((match) => match[1])
  .filter((rel): rel is string => Boolean(rel));

describe("styles/index.css manifest", () => {
  test("every @import resolves to an existing stylesheet", () => {
    const missing = imported.filter((rel) => !existsSync(resolve(STYLES_DIR, rel)));
    expect(missing).toEqual([]);
  });

  test("every co-located component stylesheet is part of the manifest", () => {
    const referenced = new Set(imported.map((rel) => rel.replace(/^\.\.\//, "")));
    const unlisted: string[] = [];

    for (const dir of readdirSync(SRC_DIR)) {
      const full = resolve(SRC_DIR, dir);
      if (!statSync(full).isDirectory() || dir === "styles" || dir === "__tests__") continue;
      for (const file of readdirSync(full)) {
        if (!file.endsWith(".css")) continue;
        if (!referenced.has(`${dir}/${file}`)) {
          unlisted.push(`${dir}/${file}`);
        }
      }
    }

    expect(unlisted).toEqual([]);
  });
});
