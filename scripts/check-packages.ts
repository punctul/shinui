import { existsSync, readFileSync } from "node:fs";
import { basename, relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

interface PackageManifest {
  name?: string;
  version?: string;
  license?: string;
  author?: string;
  repository?: unknown;
  homepage?: string;
  files?: string[];
  sideEffects?: unknown;
  main?: string;
  module?: string;
  bin?: string | Record<string, string>;
  publishConfig?: { access?: string };
  exports?: Record<string, unknown>;
}

interface PublishablePackage {
  dir: string;
  displayName: string;
  scoped: boolean;
  requiresExports: boolean;
}

const ROOT_DIR = resolve(import.meta.dirname, "..");

const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
const DIST_TAG_RE = /^[a-z][a-z0-9-]*$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const PACKAGES: PublishablePackage[] = [
  {
    dir: "packages/core",
    displayName: "@punctul/core",
    scoped: true,
    requiresExports: true,
  },
  {
    dir: "packages/primitives",
    displayName: "@punctul/primitives",
    scoped: true,
    requiresExports: true,
  },
  {
    dir: "packages/shared",
    displayName: "@punctul/shared",
    scoped: true,
    requiresExports: true,
  },
  {
    dir: "packages/tokens",
    displayName: "@punctul/tokens",
    scoped: true,
    requiresExports: true,
  },
  {
    dir: "packages/cli",
    displayName: "shinui",
    scoped: false,
    requiresExports: false,
  },
];

const rootLicense = readFileSync(resolve(ROOT_DIR, "LICENSE"), "utf-8").trim();

const errors: string[] = [];
const warnings: string[] = [];
const versionsByName = new Map<string, string>();

function error(message: string): void {
  errors.push(message);
}

function warn(message: string): void {
  warnings.push(message);
}

for (const pkg of PACKAGES) {
  const pkgDir = resolve(ROOT_DIR, pkg.dir);
  const manifestPath = resolve(pkgDir, "package.json");
  const label = pkg.displayName;

  if (!existsSync(manifestPath)) {
    error(`${label}: package.json not found at ${pkg.dir}`);
    continue;
  }

  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as PackageManifest;

  if (manifest.name !== label) {
    error(`${label}: manifest "name" must be "${label}" (found: ${String(manifest.name)})`);
  }

  if (typeof manifest.version !== "string" || !SEMVER_RE.test(manifest.version)) {
    error(`${label}: invalid SemVer "version" (${String(manifest.version)})`);
  } else {
    versionsByName.set(label, manifest.version);
  }

  if (manifest.license !== "MIT") {
    error(`${label}: "license" must be "MIT" (found: ${String(manifest.license)})`);
  }
  if (!manifest.author) {
    error(`${label}: missing "author"`);
  }

  const licensePath = resolve(pkgDir, "LICENSE");
  if (!existsSync(licensePath)) {
    error(`${label}: missing LICENSE file (npm publishes only the package-local LICENSE)`);
  } else if (readFileSync(licensePath, "utf-8").trim() !== rootLicense) {
    error(`${label}: LICENSE differs from the root LICENSE — keep them in sync`);
  }

  if (!existsSync(resolve(pkgDir, "README.md"))) {
    error(`${label}: missing README.md (shown on the npm package page)`);
  }

  if (!Array.isArray(manifest.files) || !manifest.files.includes("dist")) {
    error(`${label}: "files" must include "dist" so the build output is published`);
  }

  if (!("sideEffects" in manifest)) {
    error(
      `${label}: missing "sideEffects" declaration (false for pure packages, CSS globs otherwise)`,
    );
  }

  if (pkg.scoped && manifest.publishConfig?.access !== "public") {
    error(`${label}: scoped package requires "publishConfig": { "access": "public" }`);
  }

  if (pkg.requiresExports && !manifest.exports) {
    error(`${label}: missing "exports" map`);
  }

  if (!manifest.repository) {
    warn(`${label}: no "repository" field — add it once the GitHub repo exists`);
  }
  if (!manifest.homepage) {
    warn(`${label}: no "homepage" field — add it once the docs site is deployed`);
  }

  const distDir = resolve(pkgDir, "dist");
  if (!existsSync(distDir)) {
    error(`${label}: dist/ not found — run "bun run build" before packing`);
  } else {
    for (const file of walkFiles(distDir)) {
      const rel = relative(distDir, file);
      const name = basename(file);
      if (rel.split(/[\\/]/).includes("__tests__") || /\.(?:test|spec)\./.test(name)) {
        error(`${label}: test artifact must not be published: dist/${rel}`);
      }
    }
    for (const field of ["main", "module"] as const) {
      const target = manifest[field];
      if (typeof target === "string" && !existsSync(resolve(pkgDir, target))) {
        error(`${label}: "${field}" target "${target}" does not exist — run "bun run build"`);
      }
    }
  }
  if (existsSync(distDir) && manifest.bin) {
    const binEntries =
      typeof manifest.bin === "string"
        ? [[label, manifest.bin] as const]
        : Object.entries(manifest.bin);
    for (const [binName, target] of binEntries) {
      if (!existsSync(resolve(pkgDir, target))) {
        error(`${label}: bin "${binName}" target "${target}" does not exist`);
      }
    }
  }
}

const prePath = resolve(ROOT_DIR, ".changeset/pre.json");
if (existsSync(prePath)) {
  const preData: unknown = JSON.parse(readFileSync(prePath, "utf-8"));
  if (isRecord(preData) && preData.mode === "pre") {
    const tag = preData.tag;
    if (typeof tag !== "string" || !DIST_TAG_RE.test(tag)) {
      error(`.changeset/pre.json: invalid prerelease tag (${String(tag)})`);
    } else {
      const preSuffixRe = new RegExp(`-${tag}\\.(0|[1-9]\\d*)$`);
      for (const [name, version] of versionsByName) {
        if (!preSuffixRe.test(version)) {
          error(
            `${name}: prerelease version "${version}" must end with "-${tag}.<number>" while .changeset/pre.json is in pre mode`,
          );
        }
      }
    }
  }
}

const changesetConfigPath = resolve(ROOT_DIR, ".changeset/config.json");
if (existsSync(changesetConfigPath)) {
  const csConfig: unknown = JSON.parse(readFileSync(changesetConfigPath, "utf-8"));
  if (isRecord(csConfig) && Array.isArray(csConfig.fixed)) {
    const knownNames = new Set(PACKAGES.map((pkg) => pkg.displayName));
    for (const group of csConfig.fixed) {
      if (!Array.isArray(group)) continue;
      const entries: Array<{ name: string; version: string }> = [];
      for (const member of group) {
        if (typeof member !== "string") {
          error(`.changeset/config.json: fixed group member must be a string`);
          continue;
        }
        if (!knownNames.has(member)) {
          error(`.changeset/config.json: unknown package "${member}" in fixed group`);
          continue;
        }
        const version = versionsByName.get(member);
        if (version !== undefined) {
          entries.push({ name: member, version });
        }
      }
      const uniqueVersions = new Set(entries.map((entry) => entry.version));
      if (uniqueVersions.size > 1) {
        const summary = entries.map((entry) => `${entry.name}@${entry.version}`).join(", ");
        error(`Fixed package group versions are out of sync: ${summary}`);
      }
    }
  }
}

console.log("\n📦 ShinUI Package Readiness Check");
console.log("━".repeat(60));

if (warnings.length > 0) {
  console.log("\n⚠️  Warnings:");
  for (const message of warnings) console.log(`   - ${message}`);
}

if (errors.length > 0) {
  console.error("\n❌ Errors:");
  for (const message of errors) console.error(`   - ${message}`);
  console.error("\n❌ Package readiness check failed.\n");
  process.exit(1);
}

console.log("\n✅ All publishable packages are ready (warnings are non-blocking).\n");
