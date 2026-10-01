import { resolve } from "node:path";

/**
 * Publishes workspace packages in topological order using `bun publish` so
 * `workspace:^` dependency ranges are resolved before uploading tarballs.
 *
 * GitHub Packages is the primary target and must succeed. The unscoped `shinui`
 * CLI is published to npmjs only when NPM_TOKEN is present. `--tolerate-republish`
 * makes reruns safe.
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

interface PreState {
  mode?: string;
  tag?: string;
}

const preFile = Bun.file(resolve(ROOT, ".changeset/pre.json"));
const pre: PreState = (await preFile.exists()) ? await preFile.json() : {};
const tag = pre.mode === "pre" && typeof pre.tag === "string" ? pre.tag : "latest";

if (!/^[a-z][a-z0-9-]*$/i.test(tag)) {
  throw new Error(`Invalid dist-tag from .changeset/pre.json: ${tag}`);
}

// changesets/action@v2 reads NDJSON events from CHANGESETS_OUTPUT. Initialize
// an empty file so the action still succeeds when no new tags are created, and
// let `changeset git-tag` append `git-tag` events for the action's API pusher.
const outputPath = process.env.CHANGESETS_OUTPUT;
if (outputPath) await Bun.write(outputPath, "");

// Prefer explicit env tokens when present: Bun does not read GITHUB_TOKEN or
// NPM_TOKEN automatically. Falling back to ~/.npmrc keeps CI and local login
// workflows working without exporting the tokens twice.
const scopedToken = process.env.GITHUB_TOKEN;
const cliToken = process.env.NPM_TOKEN;

async function publish(dir: string, registry: string, token: string | undefined): Promise<number> {
  const env: Record<string, string | undefined> = { ...process.env };
  if (token) env.NPM_CONFIG_TOKEN = token;

  console.log(`📦 Publishing ${dir} to ${registry} (tag: ${tag})...`);
  const result = Bun.spawn(
    [
      "bun",
      "publish",
      "--registry",
      registry,
      "--access",
      "public",
      "--tag",
      tag,
      "--tolerate-republish",
    ],
    {
      cwd: resolve(ROOT, dir),
      stdin: "inherit",
      stdout: "inherit",
      stderr: "inherit",
      env,
    },
  );
  return result.exited;
}

for (const dir of GITHUB_ORDER) {
  if ((await publish(dir, GITHUB_PACKAGES, scopedToken)) !== 0) {
    console.error(`❌ Failed to publish ${dir} to GitHub Packages`);
    process.exit(1);
  }
}

console.log("✅ GitHub Packages release complete");

let cliPublished = false;

if (cliToken === undefined || cliToken === "") {
  console.log("↷ Skipping shinui CLI: NPM_TOKEN is not set");
} else if ((await publish("packages/cli", NPMJS, cliToken)) !== 0) {
  console.warn("⚠️  shinui CLI publish failed; the GitHub Packages release is unaffected");
} else {
  cliPublished = true;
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
    const tagCheck = Bun.spawn(["git", "rev-parse", "--verify", "--quiet", `refs/tags/${cliTag}`], {
      cwd: ROOT,
      stdout: "ignore",
      stderr: "ignore",
    });
    cliTagExistedBefore = (await tagCheck.exited) === 0;
  }
}

const tagResult = Bun.spawn(["bunx", "changeset", "git-tag"], {
  cwd: ROOT,
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
});
const tagExit = await tagResult.exited;

// changeset git-tag tags every non-ignored package unconditionally; drop the
// shinui CLI tag if the CLI was skipped or failed to publish.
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
    const raw = await Bun.file(outputPath).text();
    const kept = raw.split("\n").filter((line) => {
      const trimmed = line.trim();
      if (trimmed.length === 0) return false;
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "packageName" in parsed &&
          parsed.packageName === "shinui"
        ) {
          return false;
        }
      } catch {
        // Keep non-JSON lines intact
      }
      return true;
    });
    await Bun.write(outputPath, kept.length > 0 ? `${kept.join("\n")}\n` : "");
  }
}

if (tagExit !== 0) {
  console.warn("⚠️  changeset git-tag failed; packages are published but git tags were not created");
} else if (!outputPath) {
  console.log("ℹ️  Created local git tags; run `git push --tags` when ready to push them.");
}
