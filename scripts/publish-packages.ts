import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Publishes workspace packages in topological order using `bun publish` so
 * `workspace:^` dependency ranges are resolved before uploading tarballs.
 *
 * GitHub Packages is the primary target and must succeed. The unscoped `shinui`
 * CLI is published to npmjs only when NPM_TOKEN is present; if NPM_TOKEN is set
 * and publishing the CLI fails, exit non-zero so CI never reports a false green.
 * `--tolerate-republish` makes reruns safe. Pass `--dry-run` to preview without
 * uploading or creating git tags.
 */

const ROOT = resolve(import.meta.dirname, "..");
const GITHUB_PACKAGES = "https://npm.pkg.github.com";
const NPMJS = "https://registry.npmjs.org";

const GITHUB_ORDER = [
  "packages/tokens",
  "packages/shared",
  "packages/primitives",
  "packages/core",
] as const;

const dryRun = process.argv.includes("--dry-run");

export interface PreState {
  mode?: string;
  tag?: string;
}

export function resolvePublishTag(pre: PreState): string {
  if (pre.mode === "pre") {
    if (typeof pre.tag !== "string" || pre.tag.trim().length === 0) {
      throw new Error(
        "Malformed .changeset/pre.json: mode is 'pre' but tag is missing or not a string.",
      );
    }
    const preTag = pre.tag.trim();
    if (!/^[a-z][a-z0-9-]*$/i.test(preTag)) {
      throw new Error(`Invalid dist-tag from .changeset/pre.json: ${preTag}`);
    }
    return preTag;
  }
  return "latest";
}

export function buildPublishEnv(
  baseEnv: Readonly<Record<string, string | undefined>>,
  registry: string,
  token: string | undefined,
): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = { ...baseEnv };
  if (registry === GITHUB_PACKAGES) delete env.NPM_TOKEN;
  if (registry === NPMJS) delete env.GITHUB_TOKEN;
  if (token) env.NPM_CONFIG_TOKEN = token;
  else delete env.NPM_CONFIG_TOKEN;
  return env;
}

interface PackageManifestEntrypoints {
  main?: string;
  module?: string;
  bin?: string | Record<string, string>;
}

/** Returns compiled entrypoint paths declared by a package manifest that are missing on disk. */
export function getMissingDistEntrypoints(
  pkgDir: string,
  manifest: PackageManifestEntrypoints,
): string[] {
  const targets = new Set<string>();
  if (typeof manifest.main === "string") targets.add(manifest.main);
  if (typeof manifest.module === "string") targets.add(manifest.module);
  if (typeof manifest.bin === "string") {
    targets.add(manifest.bin);
  } else if (manifest.bin && typeof manifest.bin === "object") {
    for (const target of Object.values(manifest.bin)) {
      if (typeof target === "string") targets.add(target);
    }
  }
  const missing: string[] = [];
  for (const target of targets) {
    if (!existsSync(resolve(pkgDir, target))) missing.push(target);
  }
  return missing;
}

/** Drops the `shinui` CLI events from Changesets NDJSON output; other lines stay intact. */
export function filterCliChangesetEvents(raw: string): string {
  const kept = raw.split("\n").filter((line) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) return false;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      return !(
        typeof parsed === "object" &&
        parsed !== null &&
        "packageName" in parsed &&
        parsed.packageName === "shinui"
      );
    } catch {
      return true;
    }
  });
  return kept.length > 0 ? `${kept.join("\n")}\n` : "";
}

async function main(): Promise<void> {
  const preFile = Bun.file(resolve(ROOT, ".changeset/pre.json"));
  const pre: PreState = (await preFile.exists()) ? await preFile.json() : {};
  const tag = resolvePublishTag(pre);

  const scopedToken = process.env.GITHUB_TOKEN;
  const cliToken = process.env.NPM_TOKEN;
  const shouldPublishCli = cliToken !== undefined && cliToken !== "";

  const dirsToVerify = shouldPublishCli ? [...GITHUB_ORDER, "packages/cli"] : [...GITHUB_ORDER];
  for (const dir of dirsToVerify) {
    const pkgDir = resolve(ROOT, dir);
    if (!existsSync(resolve(pkgDir, "dist"))) {
      console.error(`❌ Missing build output at ${dir}/dist — run \`bun run build\` first.`);
      process.exit(1);
    }
    const manifest = JSON.parse(
      readFileSync(resolve(pkgDir, "package.json"), "utf-8"),
    ) as PackageManifestEntrypoints;
    const missing = getMissingDistEntrypoints(pkgDir, manifest);
    if (missing.length > 0) {
      console.error(
        `❌ Missing compiled entrypoint(s) in ${dir}: ${missing.join(", ")} — run \`bun run build\` first.`,
      );
      process.exit(1);
    }
  }

  // changesets/action@v2 reads NDJSON events from CHANGESETS_OUTPUT. Initialize
  // an empty file so the action still succeeds when no new tags are created, and
  // let `changeset git-tag` append `git-tag` events for the action's API pusher.
  const outputPath = process.env.CHANGESETS_OUTPUT;
  if (outputPath && !dryRun) await Bun.write(outputPath, "");

  async function publish(
    dir: string,
    registry: string,
    token: string | undefined,
  ): Promise<number> {
    const env = buildPublishEnv(process.env, registry, token);

    console.log(
      `📦 ${dryRun ? "[dry-run] " : ""}Publishing ${dir} to ${registry} (tag: ${tag})...`,
    );
    const args = [
      process.execPath,
      "publish",
      "--registry",
      registry,
      "--access",
      "public",
      "--tag",
      tag,
      "--tolerate-republish",
    ];
    if (dryRun) args.push("--dry-run");

    const result = Bun.spawn(args, {
      cwd: resolve(ROOT, dir),
      stdin: "inherit",
      stdout: "inherit",
      stderr: "inherit",
      env,
    });
    return result.exited;
  }

  for (const dir of GITHUB_ORDER) {
    if ((await publish(dir, GITHUB_PACKAGES, scopedToken)) !== 0) {
      console.error(`❌ Failed to publish ${dir} to GitHub Packages`);
      process.exit(1);
    }
  }

  console.log(`✅ GitHub Packages ${dryRun ? "dry-run" : "release"} complete`);

  let cliPublished = false;

  if (!shouldPublishCli) {
    console.log("↷ Skipping shinui CLI: NPM_TOKEN is not set");
  } else if ((await publish("packages/cli", NPMJS, cliToken)) !== 0) {
    console.error("❌ Failed to publish shinui CLI to npmjs (NPM_TOKEN was provided)");
    process.exit(1);
  } else {
    cliPublished = true;
  }

  if (dryRun) {
    console.log("ℹ️  Dry run complete; skipping git tag creation.");
    process.exit(0);
  }

  let cliTag: string | undefined;
  let cliTagExistedBefore = false;

  if (!cliPublished) {
    const cliManifest: unknown = await Bun.file(resolve(ROOT, "packages/cli/package.json")).json();
    if (
      typeof cliManifest === "object" &&
      cliManifest !== null &&
      "version" in cliManifest &&
      typeof cliManifest.version === "string" &&
      cliManifest.version.length > 0
    ) {
      cliTag = `shinui@${cliManifest.version}`;
      const tagCheck = Bun.spawn(
        ["git", "rev-parse", "--verify", "--quiet", `refs/tags/${cliTag}`],
        {
          cwd: ROOT,
          stdout: "ignore",
          stderr: "ignore",
        },
      );
      cliTagExistedBefore = (await tagCheck.exited) === 0;
    }
  }

  const tagResult = Bun.spawn([process.execPath, "x", "changeset", "git-tag"], {
    cwd: ROOT,
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  });
  const tagExit = await tagResult.exited;

  // changeset git-tag tags every non-ignored package unconditionally; drop the
  // shinui CLI tag if the CLI was skipped.
  if (!cliPublished) {
    if (cliTag !== undefined && !cliTagExistedBefore) {
      const cleanup = Bun.spawn(["git", "tag", "-d", cliTag], {
        cwd: ROOT,
        stdout: "ignore",
        stderr: "ignore",
      });
      await cleanup.exited;
    }
    if (outputPath) {
      await Bun.write(outputPath, filterCliChangesetEvents(await Bun.file(outputPath).text()));
    }
  }

  if (tagExit !== 0) {
    console.error(
      "❌ changeset git-tag failed; packages are published but git tags were not created. Fix the tag failure and rerun (use --tolerate-republish).",
    );
    process.exit(1);
  } else if (!outputPath) {
    console.log("ℹ️  Created local git tags; run `git push --tags` when ready to push them.");
  }
}

if (import.meta.main) {
  await main();
}
