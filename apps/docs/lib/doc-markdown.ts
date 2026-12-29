import type { DocItemView, DocPropItem } from "../content/types";

function escapeCell(value: string): string {
  return value.replace(/\s+/g, " ").trim().replaceAll("|", "\\|");
}

function renderPropTable(items: readonly DocPropItem[], showDefault: boolean): string {
  const header = showDefault
    ? "| Property | Type | Default | Description |\n| :--- | :--- | :--- | :--- |"
    : "| Return key | Type | Description |\n| :--- | :--- | :--- |";
  const rows = items.map((item) => {
    const name = `${item.name}${item.required ? " *" : ""}`;
    if (showDefault) {
      return `| ${escapeCell(name)} | ${escapeCell(item.type)} | ${escapeCell(item.defaultValue ?? "—")} | ${escapeCell(item.description)} |`;
    }
    return `| ${escapeCell(name)} | ${escapeCell(item.type)} | ${escapeCell(item.description)} |`;
  });
  return [header, ...rows].join("\n");
}

function renderPropSections(items: readonly DocPropItem[], showDefault: boolean): string {
  const hasSubcomponents = items.some((item) => item.component !== undefined);
  if (!hasSubcomponents) return renderPropTable(items, showDefault);

  const groups = new Map<string, DocPropItem[]>();
  for (const item of items) {
    const name = item.component ?? "Root component";
    const group = groups.get(name);
    if (group) group.push(item);
    else groups.set(name, [item]);
  }

  return [...groups.entries()]
    .map(([name, group]) => `### ${name}\n\n${renderPropTable(group, showDefault)}`)
    .join("\n\n");
}

/**
 * Builds an LLM-friendly Markdown reference from the same `DocItem` data that
 * renders the HTML page. Served by the `/md/*` routes; the "Copy page" action
 * fetches those routes instead of duplicating the Markdown in every page payload.
 */
export function docToMarkdown(doc: DocItemView, kind: "component" | "hook"): string {
  const sourcePath =
    kind === "component" ? `/docs/components/${doc.slug}` : `/docs/hooks/${doc.slug}`;
  const badge =
    kind === "hook"
      ? "Headless utility hook"
      : doc.rsc
        ? "React Server Component (RSC)"
        : "Client component";

  const blocks: string[] = [
    `# ${doc.title}`,
    `> ${badge} · [Live documentation](${sourcePath})`,
    doc.description,
  ];

  blocks.push(
    [
      "## Installation",
      "",
      "Eject the source into your project:",
      "",
      "```bash",
      doc.cliEject,
      "```",
      "",
      "Or import the published package:",
      "",
      "```tsx",
      doc.npmImport,
      "```",
    ].join("\n"),
  );

  if (doc.props.length > 0) {
    blocks.push(
      `## ${kind === "hook" ? "Parameters & options" : "Props"}\n\n${renderPropSections(doc.props, true)}`,
    );
  }

  const returns = doc.returns ?? [];
  if (doc.returnType !== undefined || returns.length > 0) {
    blocks.push("## Return value");
    if (doc.returnType !== undefined) blocks.push(`Signature: \`${doc.returnType}\``);
    if (returns.length > 0) blocks.push(renderPropSections(returns, false));
  }

  const notes = doc.notes ?? [];
  if (notes.length > 0) {
    blocks.push(`## Usage notes\n\n${notes.map((note) => `- ${note}`).join("\n")}`);
  }

  blocks.push(`## Source\n\n${sourcePath}`);

  return `${blocks.join("\n\n")}\n`;
}
