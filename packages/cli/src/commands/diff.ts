import { existsSync, readFileSync } from "node:fs";
import { getRegistryItem, listRegistryItems } from "../registry/registry";
import { DEFAULT_CONFIG, loadConfig, resolveAliases, resolveWithin } from "../utils/config";
import { logger } from "../utils/logger";
import { normalizeImports } from "../utils/normalize";
import { resolveItemFileTarget } from "./add";

export function diffCommand(componentName?: string, cwd = process.cwd()): void {
  const config = loadConfig(cwd) ?? DEFAULT_CONFIG;
  const aliases = resolveAliases(config, cwd);
  const compDir = aliases.componentsDir;
  const normalizeAliases = {
    hooks: aliases.hooksAlias,
    lib: aliases.libAlias,
    utils: aliases.utilsAlias,
    components: aliases.componentsAlias,
  };

  if (componentName && !getRegistryItem(componentName)) {
    logger.error(`Unknown registry item "${componentName}".`);
    process.exitCode = 1;
    return;
  }

  const targets = componentName
    ? [componentName]
    : listRegistryItems()
        .filter((i) => i.type === "component")
        .map((i) => i.name);

  let hasDiff = false;

  for (const name of targets) {
    const item = getRegistryItem(name);
    if (!item) continue;

    if (item.type === "component" && !componentName) {
      const targetDir = resolveWithin(compDir, item.name);
      if (!existsSync(targetDir)) continue;
    }

    for (const file of item.files) {
      const { targetPath: localFile } = resolveItemFileTarget(
        cwd,
        config,
        aliases,
        item,
        file.name,
      );
      if (!existsSync(localFile)) {
        logger.warn(`${item.name}/${file.name}: Local file not found.`);
        hasDiff = true;
        continue;
      }

      const localContent = readFileSync(localFile, "utf-8");
      // Compare ignoring CRLF vs LF and local import rewrites
      const cleanLocal = localContent.replace(/\r\n/g, "\n");
      const cleanRegistry = normalizeImports(file.content, normalizeAliases).replace(/\r\n/g, "\n");

      if (cleanLocal !== cleanRegistry) {
        logger.info(
          `${logger.bold(item.name)}/${file.name}: Differences found against the upstream registry.`,
        );
        hasDiff = true;
      } else {
        logger.success(`${item.name}/${file.name}: Fully in sync with latest registry.`);
      }
    }
  }

  if (hasDiff) {
    process.exitCode = 1;
  } else {
    logger.success("All checked components are identical to the registry!");
  }
}
