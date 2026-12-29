import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildPublishEnv,
  filterCliChangesetEvents,
  getMissingDistEntrypoints,
  resolvePublishTag,
} from "../publish-packages";

describe("publish-packages helpers", () => {
  test("resolvePublishTag returns latest outside pre mode and validates pre tags", () => {
    expect(resolvePublishTag({})).toBe("latest");
    expect(resolvePublishTag({ mode: "exit" })).toBe("latest");
    expect(resolvePublishTag({ mode: "pre", tag: "beta" })).toBe("beta");
    expect(resolvePublishTag({ mode: "pre", tag: "rc-1" })).toBe("rc-1");
    expect(() => resolvePublishTag({ mode: "pre" })).toThrow(/missing or not a string/i);
    expect(() => resolvePublishTag({ mode: "pre", tag: "" })).toThrow(/missing or not a string/i);
    expect(() => resolvePublishTag({ mode: "pre", tag: "123-bad" })).toThrow(/Invalid dist-tag/i);
  });

  test("buildPublishEnv isolates registry tokens between GitHub Packages and npmjs", () => {
    const base = { GITHUB_TOKEN: "gh-secret", NPM_TOKEN: "npm-secret", PATH: "/bin" };

    const ghEnv = buildPublishEnv(base, "https://npm.pkg.github.com", base.GITHUB_TOKEN);
    expect(ghEnv.NPM_CONFIG_TOKEN).toBe("gh-secret");
    expect(ghEnv.GITHUB_TOKEN).toBe("gh-secret");
    expect(ghEnv.NPM_TOKEN).toBeUndefined();

    const npmEnv = buildPublishEnv(base, "https://registry.npmjs.org", base.NPM_TOKEN);
    expect(npmEnv.NPM_CONFIG_TOKEN).toBe("npm-secret");
    expect(npmEnv.NPM_TOKEN).toBe("npm-secret");
    expect(npmEnv.GITHUB_TOKEN).toBeUndefined();
  });

  test("buildPublishEnv drops inherited NPM_CONFIG_TOKEN when no token is provided", () => {
    const base = { NPM_CONFIG_TOKEN: "inherited", GITHUB_TOKEN: undefined as string | undefined };

    const ghEnv = buildPublishEnv(base, "https://npm.pkg.github.com", undefined);
    expect(ghEnv.NPM_CONFIG_TOKEN).toBeUndefined();

    const npmEnv = buildPublishEnv(base, "https://registry.npmjs.org", undefined);
    expect(npmEnv.NPM_CONFIG_TOKEN).toBeUndefined();
  });

  test("getMissingDistEntrypoints detects types-only dist directories", () => {
    const dir = mkdtempSync(join(tmpdir(), "shinui-publish-"));
    try {
      writeFileSync(join(dir, "present.js"), "");
      expect(
        getMissingDistEntrypoints(dir, {
          main: "./present.js",
          module: "./missing.js",
          bin: { shinui: "./bin.js" },
        }),
      ).toEqual(["./missing.js", "./bin.js"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("filterCliChangesetEvents", () => {
  test("drops only the CLI events and blank lines", () => {
    const scoped = '{"packageName":"@punctul/core","tag":"@punctul/core@1.0.0"}';
    const raw = `{"packageName":"shinui"}\n\n${scoped}\nnot json\n`;
    expect(filterCliChangesetEvents(raw)).toBe(`${scoped}\nnot json\n`);
    expect(filterCliChangesetEvents('{"packageName":"shinui"}\n')).toBe("");
  });
});
