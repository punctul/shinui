import {
  existsSync,
  lstatSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

export interface ShinUIConfig {
  $schema?: string;
  style: "default";
  tailwind?: {
    css?: string;
  };
  aliases: {
    components: string;
    hooks: string;
    utils: string;
  };
}

export const DEFAULT_CONFIG: ShinUIConfig = {
  $schema: "https://shinui.dev/schema.json",
  style: "default",
  tailwind: {
    css: "app/globals.css",
  },
  aliases: {
    components: "@/components/shinui",
    hooks: "@/hooks/shinui",
    utils: "@/lib/utils",
  },
};

const CONFIG_FILE = "shinui.json";

/**
 * Pure containment check: true when `resolved` is `root` or a descendant of
 * it, honoring the separator boundary. Windows paths compare case-insensitively
 * (drive/directory casing can differ).
 */
export function isPathWithin(
  root: string,
  resolved: string,
  platform: string = process.platform,
): boolean {
  const win32 = platform === "win32";
  const normalize = (value: string): string => {
    const unified = win32 ? value.replace(/\\/g, "/") : value;
    const trimmed = unified.replace(/\/+$/, "");
    return win32 ? trimmed.toLowerCase() : trimmed;
  };
  const normalizedRoot = normalize(root);
  const normalizedResolved = normalize(resolved);
  return (
    normalizedResolved === normalizedRoot || normalizedResolved.startsWith(`${normalizedRoot}/`)
  );
}

function resolveRealTarget(targetPath: string): string {
  const missing: string[] = [];
  let cursor = resolve(targetPath);
  let symlinkHops = 0;
  while (!existsSync(cursor)) {
    // existsSync follows symlinks, so a dangling link looks missing; follow it explicitly.
    let linkTarget: string | null = null;
    try {
      if (lstatSync(cursor).isSymbolicLink()) {
        linkTarget = readlinkSync(cursor);
      }
    } catch {
      linkTarget = null;
    }
    if (linkTarget !== null) {
      if (symlinkHops >= 40) {
        throw new Error(`Too many symbolic link levels resolving "${targetPath}".`);
      }
      cursor = resolve(realpathSync(dirname(cursor)), linkTarget);
      symlinkHops++;
      continue;
    }
    const parent = dirname(cursor);
    if (parent === cursor) break;
    missing.push(basename(cursor));
    cursor = parent;
  }
  const realBase = existsSync(cursor) ? realpathSync(cursor) : cursor;
  return missing.length > 0 ? join(realBase, ...missing.toReversed()) : realBase;
}

/**
 * Resolves `targetPath` relative to `baseDir` and rejects paths that escape
 * outside `baseDir` (including `../` traversal, outside absolute paths, and
 * symlinks pointing outside `baseDir`).
 */
export function resolveWithin(baseDir: string, targetPath: string): string {
  const root = resolve(baseDir);
  const resolved = resolve(root, targetPath);
  if (!isPathWithin(root, resolved)) {
    throw new Error(`Invalid path "${targetPath}": escapes target directory "${root}".`);
  }
  const realRoot = resolveRealTarget(root);
  const realResolved = resolveRealTarget(resolved);
  if (!isPathWithin(realRoot, realResolved)) {
    throw new Error(`Invalid path "${targetPath}": symlink escapes target directory "${root}".`);
  }
  return resolved;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stripTsExtension(value: string): string {
  return value.replace(/\.tsx?$/, "");
}

function normalizeAlias(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().replace(/\/+$/, "");
  return trimmed || fallback;
}

export function resolveConfigPath(cwd = process.cwd()): string {
  return resolveWithin(cwd, CONFIG_FILE);
}

export function loadConfig(cwd = process.cwd()): ShinUIConfig | null {
  const filePath = resolveConfigPath(cwd);
  if (!existsSync(filePath)) {
    return null;
  }

  let parsed: unknown;
  try {
    const raw = readFileSync(filePath, "utf-8");
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `Invalid ${CONFIG_FILE}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  if (!isPlainRecord(parsed)) {
    throw new Error(`Invalid ${CONFIG_FILE}: root value must be a JSON object.`);
  }

  const tailwind = isPlainRecord(parsed.tailwind) ? parsed.tailwind : undefined;
  const aliases = isPlainRecord(parsed.aliases) ? parsed.aliases : undefined;

  const utilsAlias = stripTsExtension(normalizeAlias(aliases?.utils, DEFAULT_CONFIG.aliases.utils));

  const cssPath =
    typeof tailwind?.css === "string" && tailwind.css.trim()
      ? tailwind.css.trim()
      : DEFAULT_CONFIG.tailwind?.css;

  return {
    ...(typeof parsed.$schema === "string"
      ? { $schema: parsed.$schema }
      : DEFAULT_CONFIG.$schema
        ? { $schema: DEFAULT_CONFIG.$schema }
        : {}),
    style: "default",
    tailwind: {
      ...(cssPath !== undefined ? { css: cssPath } : {}),
    },
    aliases: {
      components: normalizeAlias(aliases?.components, DEFAULT_CONFIG.aliases.components),
      hooks: normalizeAlias(aliases?.hooks, DEFAULT_CONFIG.aliases.hooks),
      utils: utilsAlias,
    },
  };
}

export function saveConfig(config: ShinUIConfig, cwd = process.cwd()): void {
  const filePath = resolveConfigPath(cwd);
  writeFileSync(filePath, JSON.stringify(config, null, 2), "utf-8");
}

/** Updates only `tailwind.css` in an existing shinui.json, preserving unknown fields. */
export function saveTailwindCss(css: string, cwd = process.cwd()): void {
  const filePath = resolveConfigPath(cwd);
  const parsed: unknown = JSON.parse(readFileSync(filePath, "utf-8"));
  if (!isPlainRecord(parsed)) {
    throw new Error(`Invalid ${CONFIG_FILE}: root value must be a JSON object.`);
  }
  const tailwind = isPlainRecord(parsed.tailwind) ? parsed.tailwind : {};
  parsed.tailwind = { ...tailwind, css };
  writeFileSync(filePath, JSON.stringify(parsed, null, 2), "utf-8");
}

export interface ResolvedAliases {
  /** Absolute path of the components directory. */
  componentsDir: string;
  /** Absolute path of the hooks directory. */
  hooksDir: string;
  /** Absolute path of the cn/utils file without extension. */
  utilsPath: string;
  /** Import alias for the cn/utils file without extension (e.g. "@/lib/utils"). */
  utilsAlias: string;
  /** Absolute path of the shared lib directory. */
  libDir: string;
  /** Import alias used for shared lib helpers (e.g. "@/lib/shinui"). */
  libAlias: string;
  /** Import alias used for ejected hooks (e.g. "@/hooks/shinui"). */
  hooksAlias: string;
  /** Import alias prefix used for ejected components (e.g. "@/components/shinui"). */
  componentsAlias: string;
}

/**
 * Directory that `@/*` or `~/*` points to, from the project's tsconfig `paths`
 * (e.g. "./src/*"). Falls back to the project root.
 * shortcut: `extends` is not followed; follow it if a template needs it.
 */
function aliasBaseDir(prefix: string, cwd: string): string {
  for (const name of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    const file = resolve(cwd, name);
    if (!existsSync(file)) continue;
    // tsconfig allows comments and trailing commas; strings are kept as they are
    // because "@/*" looks like the start of a comment.
    const text = readFileSync(file, "utf-8")
      .replace(/^\uFEFF/, "")
      .replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, "$1")
      .replace(/,(\s*[}\]])/g, "$1");
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      continue;
    }
    const options = isPlainRecord(parsed) ? parsed.compilerOptions : undefined;
    if (!isPlainRecord(options) || !isPlainRecord(options.paths)) continue;
    const targets = options.paths[`${prefix}/*`];
    const target = Array.isArray(targets) ? targets[0] : undefined;
    if (typeof target !== "string") continue;
    const baseUrl = typeof options.baseUrl === "string" ? options.baseUrl : ".";
    return join(baseUrl, target.replace(/\*$/, ""));
  }
  return ".";
}

function aliasToPath(alias: string, cwd = process.cwd()): string {
  const match = /^([@~])(?:\/(.*))?$/.exec(alias);
  if (!match) return resolveWithin(cwd, alias);
  return resolveWithin(cwd, join(aliasBaseDir(match[1] ?? "@", cwd), match[2] ?? "."));
}

function deriveLibAlias(utilsAlias: string): string {
  const lastSlash = utilsAlias.lastIndexOf("/");
  if (lastSlash === -1) return ".";
  return utilsAlias.slice(0, lastSlash) || "@";
}

export function resolveAliases(config: ShinUIConfig, cwd = process.cwd()): ResolvedAliases {
  const root = resolve(cwd);
  const componentsAlias = normalizeAlias(
    config.aliases.components,
    DEFAULT_CONFIG.aliases.components,
  );
  const hooksAlias = normalizeAlias(config.aliases.hooks, DEFAULT_CONFIG.aliases.hooks);
  const utilsAlias = stripTsExtension(
    normalizeAlias(config.aliases.utils, DEFAULT_CONFIG.aliases.utils),
  );
  const utilsPath = aliasToPath(utilsAlias, root);
  if (utilsPath === root || utilsAlias === "@" || utilsAlias === "~") {
    throw new Error(
      `Invalid aliases.utils "${config.aliases.utils}": must point to a file inside the project directory.`,
    );
  }
  // Helpers get their own folder so they never collide with the project's own
  // `lib/date.ts` and friends. Only `cn` lives at the configured utils path.
  const libAlias = `${deriveLibAlias(utilsAlias)}/shinui`;
  return {
    componentsDir: aliasToPath(componentsAlias, root),
    hooksDir: aliasToPath(hooksAlias, root),
    utilsPath,
    utilsAlias,
    libDir: resolveWithin(root, join(dirname(utilsPath), "shinui")),
    libAlias,
    hooksAlias,
    componentsAlias,
  };
}
