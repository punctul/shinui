export interface RelativeMarkdownLink {
  /** Original link target, including any `#fragment`. */
  href: string;
  /** Target with the `#fragment` stripped, suitable for resolving against the containing file. */
  path: string;
}

/** First sentence of a description, collapsed to one line and truncated to 180 chars. */
export function summary(text: string): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  const firstSentence = oneLine.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() ?? oneLine;
  return firstSentence.length > 180 ? `${firstSentence.slice(0, 177)}…` : firstSentence;
}

/** Reads a scalar field from YAML-ish frontmatter, stripping matching outer quotes. */
export function readFrontmatterField(source: string, field: string): string | undefined {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source)?.[1];
  if (!frontmatter) return undefined;
  const line = new RegExp(`^${field}:\\s*(.+)$`, "m").exec(frontmatter)?.[1]?.trim();
  return line?.replace(/^["']|["']$/g, "");
}

export function validateSkillFrontmatterSource(source: string): string[] {
  const errors: string[] = [];
  const name = readFrontmatterField(source, "name");
  const description = readFrontmatterField(source, "description");

  if (name !== "shinui") {
    errors.push(`SKILL.md name must be "shinui" (found: ${name ?? "missing"})`);
  }
  if (!description) {
    errors.push("SKILL.md is missing the required description");
  } else if (description.length > 1024) {
    errors.push(
      `SKILL.md description is ${description.length} characters; the Agent Skills limit is 1024`,
    );
  }
  if (source.split("\n").length > 500) {
    errors.push("SKILL.md must stay under 500 lines; move details into references/");
  }
  return errors;
}

/** Extracts relative markdown link targets, skipping external, mailto, anchor-only, and root links. */
export function extractRelativeMarkdownLinks(markdown: string): RelativeMarkdownLink[] {
  const links: RelativeMarkdownLink[] = [];
  for (const match of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = match[1];
    if (!href || /^(https?:|mailto:|#|\/)/.test(href)) continue;
    const pathPart = href.split("#")[0];
    if (!pathPart) continue;
    links.push({ href, path: pathPart });
  }
  return links;
}
