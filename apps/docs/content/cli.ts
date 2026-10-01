/**
 * CLI eject-name overrides for slugs whose `shinui` CLI package name differs
 * from the docs slug. Every other slug ejects as `npx shinui add <slug>`.
 */
const CLI_NAME_BY_SLUG: Record<string, string> = {
  "data-table": "table",
  "virtual-grid": "virtual-list",
};

/** Derived install command — `npx shinui add <name>` with documented overrides. */
export function getCliEject(slug: string): string {
  return `npx shinui add ${CLI_NAME_BY_SLUG[slug] ?? slug}`;
}
