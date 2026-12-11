import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import {
  DEFAULT_CONFIG,
  loadConfig,
  resolveAliases,
  resolveWithin,
  saveConfig,
} from "../utils/config";
import { logger } from "../utils/logger";
import { ejectItems } from "./add";

export interface InitOptions {
  overwrite?: boolean | undefined;
}

/** Converts a path to a CSS import specifier (posix separators, explicit ./ prefix). */
function toCssImportPath(fromDir: string, to: string): string {
  const rel = relative(fromDir, to).split(sep).join("/");
  if (rel === "") return "./";
  return rel.startsWith(".") ? rel : `./${rel}`;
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
      console.log(
        logger.dim(`  Skipped ${file.file} (already exists, use --overwrite to replace)`),
      );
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
  const cssEntry = [configuredCssEntry, "src/app/globals.css", "app/globals.css"].find(
    (candidate) => existsSync(resolveWithin(cwd, candidate)),
  );
  if (!cssEntry) {
    logger.warn(
      `Could not find ${configuredCssEntry}. Add the ShinUI stylesheet imports manually.`,
    );
  } else {
    if (cssEntry !== configuredCssEntry) {
      // Only rewrite a config this run created. Saving a normalized existing
      // config would drop fields the loader does not know about.
      if (!existingConfig) {
        saveConfig({ ...config, tailwind: { ...config.tailwind, css: cssEntry } }, cwd);
      }
      logger.info(`Using ${cssEntry} for the stylesheet imports.`);
    }
    const content = readFileSync(resolveWithin(cwd, cssEntry), "utf-8");
    const missing = ["tokens.css", "base.css"].filter((name) => !content.includes(name));
    if (missing.length > 0) {
      const imports = missing
        .map((name) => `@import "${toCssImportPath(dirname(cssEntry), join("styles", name))}";`)
        .join("\n");
      writeFileSync(resolveWithin(cwd, cssEntry), `${imports}\n\n${content}`, "utf-8");
      logger.success(`Linked ${missing.join(", ")} into ${cssEntry}`);
    }
  }

  console.log("");
  logger.success("🎉 ShinUI initialized successfully! You can now eject components:");
  console.log(`   ${logger.bold("npx shinui add button modal virtual-list")}\n`);
}
