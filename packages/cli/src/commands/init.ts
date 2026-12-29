import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import {
  DEFAULT_CONFIG,
  loadConfig,
  resolveAliases,
  resolveConfigPath,
  resolveWithin,
  saveConfig,
  saveTailwindCss,
} from "../utils/config";
import { logger } from "../utils/logger";
import { ejectItems } from "./add";

interface InitOptions {
  overwrite?: boolean | undefined;
}

/** Converts a path to a CSS import specifier (posix separators, explicit ./ prefix). */
function toCssImportPath(fromDir: string, to: string): string {
  const rel = relative(fromDir, to).split(sep).join("/");
  if (rel === "") return "./";
  return rel.startsWith(".") ? rel : `./${rel}`;
}

/** Resolves every actual `@import` target (quoted or `url(...)`, unquoted included) in a stylesheet. */
function collectStylesheetImports(content: string, entryDir: string): Set<string> {
  const withoutComments = content.replace(/\/\*[\s\S]*?\*\//g, "");
  const imports = new Set<string>();
  const importRe =
    /@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*?))\s*\)|"([^"]*)"|'([^']*)')/gi;
  for (const match of withoutComments.matchAll(importRe)) {
    const specifier = (match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5] ?? "").trim();
    if (!specifier || /^[a-z][a-z0-9+.-]*:/i.test(specifier)) continue;
    imports.add(resolve(entryDir, specifier));
  }
  return imports;
}

/** True only when `shinui.json` explicitly configures a non-empty `tailwind.css`. */
function hasExplicitTailwindCss(cwd: string): boolean {
  try {
    const parsed: unknown = JSON.parse(readFileSync(resolveConfigPath(cwd), "utf-8"));
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return false;
    const tailwind = (parsed as Record<string, unknown>).tailwind;
    if (typeof tailwind !== "object" || tailwind === null || Array.isArray(tailwind)) return false;
    const css = (tailwind as Record<string, unknown>).css;
    return typeof css === "string" && css.trim() !== "";
  } catch {
    return false;
  }
}

export function initCommand(cwd = process.cwd(), options: InitOptions = {}): void {
  logger.info("Initializing ShinUI configuration in your project...");

  const existingConfig = loadConfig(cwd);
  if (existingConfig) {
    logger.warn("Project already has a shinui.json file. Skipping configuration creation.");
  } else {
    saveConfig(DEFAULT_CONFIG, cwd);
    logger.success("Created configuration file shinui.json");
  }

  const config = existingConfig ?? DEFAULT_CONFIG;
  const aliases = resolveAliases(config, cwd);

  // Eject the utilities every component depends on — cn, the design tokens
  // (styles/tokens.css + token helpers) and the base/shared stylesheets —
  // exactly like `add` does. Existing files are preserved unless --overwrite.
  const result = ejectItems(["cn", "tokens", "base"], cwd, {
    overwrite: options.overwrite,
  });
  for (const file of result.files) {
    if (file.status === "skipped") {
      const message =
        file.item === "cn"
          ? `  Skipped ${file.file} (already exists; never overwritten)`
          : `  Skipped ${file.file} (already exists, use --overwrite to replace)`;
      console.log(logger.dim(message));
      continue;
    }
    if (file.item === "cn") {
      logger.success(`Installed utility ${config.aliases.utils}.ts (cn)`);
    } else if (file.file === "tokens.css") {
      logger.success("Installed design tokens styles/tokens.css");
    } else if (file.file === "tokens.ts") {
      logger.success(`Installed design token helpers ${aliases.libAlias}/tokens.ts`);
    } else {
      logger.success(`Installed ${file.display}`);
    }
  }

  // Attempt to import the stylesheets in the configured Tailwind CSS
  // entrypoint if it exists, deriving the relative path from the entry depth.
  // Next.js `src/` projects keep the same file one level deeper, so probe those
  // layouts instead of silently doing nothing.
  const configuredCssEntry = config.tailwind?.css ?? "app/globals.css";
  const hasCustomCss = existingConfig !== null && hasExplicitTailwindCss(cwd);
  const candidates = hasCustomCss
    ? [configuredCssEntry]
    : [...new Set([configuredCssEntry, "src/app/globals.css", "app/globals.css"])];
  const cssEntry = candidates.find((candidate) => existsSync(resolveWithin(cwd, candidate)));
  if (!cssEntry) {
    logger.warn(
      `Could not find ${configuredCssEntry}. Add the ShinUI stylesheet imports manually.`,
    );
  } else {
    if (cssEntry !== configuredCssEntry) {
      if (!existingConfig) {
        saveConfig({ ...config, tailwind: { ...config.tailwind, css: cssEntry } }, cwd);
      } else {
        saveTailwindCss(cssEntry, cwd);
      }
      logger.info(`Using ${cssEntry} for the stylesheet imports.`);
    }
    const cssEntryPath = resolveWithin(cwd, cssEntry);
    const content = readFileSync(cssEntryPath, "utf-8");
    const existingImports = collectStylesheetImports(content, dirname(cssEntryPath));
    const missing = ["tokens.css", "base.css"].filter((name) => {
      const target = resolveWithin(cwd, join("styles", name));
      return !existingImports.has(target);
    });
    if (missing.length > 0) {
      const imports = missing
        .map(
          (name) =>
            `@import "${toCssImportPath(dirname(cssEntryPath), resolveWithin(cwd, join("styles", name)))}";`,
        )
        .join("\n");
      // `@charset` must stay the very first rule; BOM stays before it.
      const bom = content.startsWith("\uFEFF") ? "\uFEFF" : "";
      const body = bom ? content.slice(1) : content;
      const charsetMatch = /^@charset\s+"[^"]*";\s*/i.exec(body);
      const charsetPrefix = charsetMatch?.[0] ?? "";
      const rest = charsetPrefix ? body.slice(charsetPrefix.length) : body;
      writeFileSync(cssEntryPath, `${bom}${charsetPrefix}${imports}\n\n${rest}`, "utf-8");
      logger.success(`Linked ${missing.join(", ")} into ${cssEntry}`);
    }
  }

  console.log("");
  logger.success("🎉 ShinUI initialized successfully! You can now eject components:");
  console.log(`   ${logger.bold("npx shinui add button modal virtual-list")}\n`);
}
