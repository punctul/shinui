import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  getRegistryItem,
  listRegistryItems,
  type RegistryItem,
  resolveDependencies,
} from "../registry/registry";
import {
  DEFAULT_CONFIG,
  loadConfig,
  type ResolvedAliases,
  resolveAliases,
  resolveWithin,
  type ShinUIConfig,
} from "../utils/config";
import { logger } from "../utils/logger";
import { normalizeImports } from "../utils/normalize";

interface AddOptions {
  overwrite?: boolean | undefined;
  all?: boolean | undefined;
}

interface EjectFileResult {
  status: "written" | "skipped";
  /** Registry item the file belongs to. */
  item: string;
  type: "component" | "hook" | "util";
  /** Registry file name (e.g. "Button.tsx", "interactive/index.ts", "use-form-types.ts"). */
  file: string;
  /** Absolute path the file was (or would have been) written to. */
  path: string;
  /** Human-readable target shown in logs (e.g. "@/components/shinui/button/Button.tsx"). */
  display: string;
}

export interface EjectResult {
  /** One record per registry file, in processing order. */
  files: EjectFileResult[];
  /** Registry items that were ejected (including transitive registry deps). */
  items: RegistryItem[];
  /** npm packages required by the ejected items. */
  npmDependencies: string[];
}

export function resolveItemFileTarget(
  targetDir: string,
  config: ShinUIConfig,
  aliases: ResolvedAliases,
  item: Pick<RegistryItem, "name" | "type">,
  fileName: string,
): { targetPath: string; display: string } {
  if (item.type === "component") {
    return {
      targetPath: resolveWithin(aliases.componentsDir, join(item.name, fileName)),
      display: `${config.aliases.components}/${item.name}/${fileName}`,
    };
  }
  if (item.type === "hook") {
    // Hook file names are namespaced with their owning item name by
    // build-registry.ts so the flat hooks directory never sees colliding names.
    return {
      targetPath: resolveWithin(aliases.hooksDir, fileName),
      display: `${config.aliases.hooks}/${fileName}`,
    };
  }
  if (fileName.endsWith(".css")) {
    // Stylesheet utils land together in styles/ so their relative @import statements resolve.
    return {
      targetPath: resolveWithin(resolveWithin(targetDir, "styles"), fileName),
      display: fileName,
    };
  }
  if (item.name === "cn") {
    return {
      targetPath: resolveWithin(targetDir, `${aliases.utilsPath}.ts`),
      display: fileName,
    };
  }
  return {
    targetPath: resolveWithin(aliases.libDir, fileName),
    display: fileName,
  };
}

function exportsCn(source: string): boolean {
  if (/export\s+(?:async\s+)?(?:function|const|let|var)\s+cn\b/.test(source)) return true;
  for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
    const specifiers = (match[1] ?? "").split(",");
    for (const raw of specifiers) {
      const specifier = raw.trim();
      if (!specifier || /^type\s+/.test(specifier)) continue;
      const parts = specifier.split(/\s+as\s+/);
      const exportedName = (parts[1] ?? parts[0] ?? "").trim();
      if (exportedName === "cn") return true;
    }
  }
  return false;
}

/**
 * Ejects registry items (and their transitive registry dependencies) into a
 * project directory. Shared by the `add` command and the ejection smoke test.
 */
export function ejectItems(
  names: string[],
  targetDir: string,
  options: AddOptions = {},
): EjectResult {
  const config = loadConfig(targetDir) ?? DEFAULT_CONFIG;
  const aliases = resolveAliases(config, targetDir);
  const resolvedItems = resolveDependencies(names);

  const normalizeAliases = {
    hooks: aliases.hooksAlias,
    lib: aliases.libAlias,
    utils: aliases.utilsAlias,
    components: aliases.componentsAlias,
  };

  interface PlannedWrite {
    record: EjectFileResult;
    content: string | null;
  }

  // Buffer and normalize all file writes in memory before touching disk so an
  // invalid path or missing export mapping never leaves partial files behind.
  const planned: PlannedWrite[] = [];

  for (const item of resolvedItems) {
    for (const file of item.files) {
      const { targetPath, display } = resolveItemFileTarget(
        targetDir,
        config,
        aliases,
        item,
        file.name,
      );
      // The utils file is shared with the project's own helpers: never replace it.
      const exists = existsSync(targetPath);
      const shouldWrite = !exists || (options.overwrite === true && item.name !== "cn");
      if (exists && item.name === "cn" && !exportsCn(readFileSync(targetPath, "utf-8"))) {
        logger.warn(
          `${display} exists but does not export "cn". Add it yourself; components import it from there.`,
        );
      }

      if (!shouldWrite) {
        planned.push({
          record: {
            status: "skipped",
            item: item.name,
            type: item.type,
            file: file.name,
            path: targetPath,
            display,
          },
          content: null,
        });
        continue;
      }

      planned.push({
        record: {
          status: "written",
          item: item.name,
          type: item.type,
          file: file.name,
          path: targetPath,
          display,
        },
        content: normalizeImports(file.content, normalizeAliases),
      });
    }
  }

  mkdirSync(aliases.componentsDir, { recursive: true });
  mkdirSync(aliases.hooksDir, { recursive: true });
  mkdirSync(aliases.libDir, { recursive: true });

  const files: EjectFileResult[] = [];
  for (const entry of planned) {
    if (entry.content !== null) {
      mkdirSync(dirname(entry.record.path), { recursive: true });
      writeFileSync(entry.record.path, entry.content, "utf-8");
    }
    files.push(entry.record);
  }

  const npmDependencies = [...new Set(resolvedItems.flatMap((item) => item.dependencies))];
  return { files, items: resolvedItems, npmDependencies };
}

export function addCommand(items: string[], options: AddOptions = {}, cwd = process.cwd()): void {
  let targetNames = items;
  if (options.all || items.includes("all")) {
    targetNames = listRegistryItems().map((i) => i.name);
  }

  if (targetNames.length === 0) {
    logger.warn("No component or hook specified to eject.");
    console.log(`Usage: ${logger.bold("npx shinui add <component...>")}`);
    console.log(`Or:    ${logger.bold("npx shinui list")} to see available items.`);
    process.exitCode = 1;
    return;
  }

  const unknown = targetNames.filter((name) => !getRegistryItem(name));
  if (unknown.length > 0) {
    logger.warn(
      `Unknown item(s): ${unknown.join(", ")}. Run "${logger.bold("npx shinui list")}" to list available items.`,
    );
    process.exitCode = 1;
    // Stop before writing: a partial ejection with a failure exit code makes
    // scripts and users disagree about what happened.
    return;
  }

  logger.info(`Resolving dependencies for: ${targetNames.join(", ")}...`);
  const result = ejectItems(targetNames, cwd, options);

  if (result.items.length === 0) {
    logger.error("No matching components or hooks found in the registry.");
    process.exitCode = 1;
    return;
  }

  let installedCount = 0;
  for (const file of result.files) {
    if (file.status === "written") {
      logger.success(`Ejected: ${file.display}`);
      installedCount++;
    } else if (file.type === "component") {
      console.log(
        logger.dim(
          `  Skipped ${file.item}/${file.file} (already exists, use --overwrite to replace)`,
        ),
      );
    } else {
      console.log(logger.dim(`  Skipped ${file.file} (already exists)`));
    }
  }

  if (result.npmDependencies.length > 0) {
    console.log("");
    logger.info(
      `Install required npm dependencies: ${logger.bold(`bun add ${result.npmDependencies.join(" ")}`)}`,
    );
  }

  console.log("");
  logger.success(`🎉 Successfully ejected ${installedCount} files into your project!`);
}
