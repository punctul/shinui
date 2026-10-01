import { listRegistryItems } from "../registry/registry";
import { logger } from "../utils/logger";

export function listCommand(): void {
  const items = listRegistryItems();

  console.log(`\n📦 ${logger.bold("Available ShinUI Components & Hooks")}\n`);

  const components = items.filter((i) => i.type === "component");
  const hooks = items.filter((i) => i.type === "hook");
  const utils = items.filter((i) => i.type === "util");

  console.log(`${logger.cyan("Core & Performance Components:")}`);
  for (const c of components) {
    console.log(`  • ${logger.bold(c.name.padEnd(18))} ${logger.dim(c.description)}`);
  }

  console.log(`\n${logger.cyan("Utility Primitives & Hooks:")}`);
  for (const h of hooks) {
    console.log(`  • ${logger.bold(h.name.padEnd(26))} ${logger.dim(h.description)}`);
  }

  console.log(`\n${logger.cyan("Core Utilities:")}`);
  for (const u of utils) {
    console.log(`  • ${logger.bold(u.name.padEnd(18))} ${logger.dim(u.description)}`);
  }

  console.log(`\nTo eject a component into your project:`);
  console.log(`  ${logger.bold("npx shinui add <name>")}\n`);
}
