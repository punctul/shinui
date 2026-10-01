import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";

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
 * Resolves `targetPath` relative to `baseDir` and rejects paths that escape
 * outside `baseDir` (e.g. `../` traversal or outside absolute paths).
 */
export function resolveWithin(baseDir: string, targetPath: string): string {
  const root = resolve(baseDir);
  const resolved = resolve(root, targetPath);
  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) {
    throw new Error(`Invalid path "${targetPath}": escapes target directory "${root}".`);
  }
  return resolved;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stripTsExtension(value: string): string {
  return value.replace(/\.tsx?$/, "");
}

export function loadConfig(cwd = process.cwd()): ShinUIConfig | null {
  const filePath = resolve(cwd, CONFIG_FILE);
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

  const utilsAlias = stripTsExtension(
    typeof aliases?.utils === "string" && aliases.utils.trim()
      ? aliases.utils.trim()
      : DEFAULT_CONFIG.aliases.utils,
  );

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
      components:
        typeof aliases?.components === "string" && aliases.components.trim()
          ? aliases.components.trim()
          : DEFAULT_CONFIG.aliases.components,
      hooks:
        typeof aliases?.hooks === "string" && aliases.hooks.trim()
          ? aliases.hooks.trim()
          : DEFAULT_CONFIG.aliases.hooks,
      utils: utilsAlias,
    },
  };
}

export function saveConfig(config: ShinUIConfig, cwd = process.cwd()): void {
  const filePath = resolve(cwd, CONFIG_FILE);
  writeFileSync(filePath, JSON.stringify(config, null, 2), "utf-8");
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
  /** Import alias used for shared lib helpers (e.g. "@/lib"). */
  libAlias: string;
  /** Import alias used for ejected hooks (e.g. "@/hooks/shinui"). */
  hooksAlias: string;
  /** Import alias prefix used for ejected components (e.g. "@/components/shinui"). */
  componentsAlias: string;
}

function aliasToPath(alias: string, cwd = process.cwd()): string {
  const rel = alias.replace(/^[@~]\//, "");
  return resolveWithin(cwd, rel);
}

function deriveLibAlias(utilsAlias: string): string {
  const lastSlash = utilsAlias.lastIndexOf("/");
  if (lastSlash === -1) return ".";
  return utilsAlias.slice(0, lastSlash) || "@";
}

export function resolveAliases(config: ShinUIConfig, cwd = process.cwd()): ResolvedAliases {
  const utilsAlias = stripTsExtension(config.aliases.utils);
  const utilsPath = aliasToPath(utilsAlias, cwd);
  return {
    componentsDir: aliasToPath(config.aliases.components, cwd),
    hooksDir: aliasToPath(config.aliases.hooks, cwd),
    utilsPath,
    utilsAlias,
    libDir: dirname(utilsPath),
    libAlias: deriveLibAlias(utilsAlias),
    hooksAlias: config.aliases.hooks,
    componentsAlias: config.aliases.components,
  };
}
