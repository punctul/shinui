import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: validates the internal documentation set.
 *
 * 1. No `file:///` URLs or absolute local paths.
 * 2. Every relative Markdown link resolves to a file or directory.
 * 3. Every file under `docs/` has valid metadata (type, status, owner, date, scope).
 * 4. File names follow the slug convention; reports use `YYYY-MM-DD-slug.md`.
 * 5. `docs/README.md` links every active document and every report.
 *
 * Run with `bun run check:docs`.
 */

const ROOT = resolve(import.meta.dirname, "..");
const DOCS_DIR = resolve(ROOT, "docs");
const REPORTS_DIR = resolve(DOCS_DIR, "reports");
const INDEX_FILE = resolve(DOCS_DIR, "README.md");
const AGENT_RULES_DIR = resolve(ROOT, ".agents/rules");
const COPILOT_INSTRUCTIONS_DIR = resolve(ROOT, ".github/instructions");

const ROOT_MARKDOWN = ["README.md", "AGENTS.md", "GEMINI.md", "CONTRIBUTING.md"];
const EXTRA_MARKDOWN = [".github/PULL_REQUEST_TEMPLATE.md", ".github/copilot-instructions.md"];

const DOC_TYPES = new Set(["Index", "Architecture", "Guide", "Plan", "Report", "ADR"]);
const DOC_STATUSES = new Set(["Draft", "Active", "Frozen", "Superseded", "Archived"]);
const REQUIRED_METADATA = ["Type", "Status", "Owner", "Last reviewed", "Applies to"];

const SLUG_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const REPORT_FILE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;

interface LinkReference {
  line: number;
  raw: string;
}

const errors: string[] = [];
let linkCount = 0;

function display(file: string): string {
  return relative(ROOT, file);
}

function isUnder(file: string, directory: string): boolean {
  const path = relative(directory, file);
  return path !== "" && !path.startsWith("..") && !isAbsolute(path);
}

function fail(file: string, line: number | undefined, message: string): void {
  const location = line === undefined ? display(file) : `${display(file)}:${line}`;
  errors.push(`${location} — ${message}`);
}

function metadataValue(source: string, label: string): string | undefined {
  const match = source.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([^\\n·]+)`));
  return match?.[1]?.trim();
}

/**
 * Returns Markdown links on non-fenced lines. Fenced code blocks are skipped because they
 * may contain illustrative link placeholders rather than real targets.
 */
function collectLinks(file: string): LinkReference[] {
  const source = readFileSync(file, "utf8");
  const links: LinkReference[] = [];
  let inFence = false;

  for (const [index, line] of source.split("\n").entries()) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    for (const match of line.matchAll(LINK)) {
      const raw = match[1];
      if (raw) links.push({ line: index + 1, raw });
    }
  }

  return links;
}

function isExternal(raw: string): boolean {
  return /^(https?:|mailto:|tel:|data:|#)/i.test(raw);
}

function isAbsolutePath(raw: string): boolean {
  return raw.startsWith("/") || /^file:/i.test(raw) || /^[A-Za-z]:[\\/]/.test(raw);
}

function checkLinks(file: string): LinkReference[] {
  const links = collectLinks(file);

  for (const link of links) {
    linkCount += 1;
    const raw = link.raw.replace(/^<|>$/g, "").trim();
    if (isExternal(raw)) continue;

    if (isAbsolutePath(raw)) {
      fail(file, link.line, `absolute or file URL is not allowed: ${raw}`);
      continue;
    }

    const pathPart = raw.split(/[?#]/)[0];
    if (!pathPart) continue;

    let decoded = pathPart;
    try {
      decoded = decodeURIComponent(pathPart);
    } catch {
      fail(file, link.line, `invalid URL encoding in link: ${raw}`);
      continue;
    }

    const target = resolve(dirname(file), decoded);
    if (!existsSync(target)) {
      fail(file, link.line, `link target does not exist: ${raw}`);
    }
  }

  return links;
}

function validateMetadata(file: string): void {
  const source = readFileSync(file, "utf8");

  for (const label of REQUIRED_METADATA) {
    if (!metadataValue(source, label)) {
      fail(file, undefined, `missing metadata field: **${label}:**`);
    }
  }

  const type = metadataValue(source, "Type");
  if (type && !DOC_TYPES.has(type)) {
    fail(file, undefined, `invalid Type "${type}" (expected ${[...DOC_TYPES].join(", ")})`);
  }

  const status = metadataValue(source, "Status");
  if (status && !DOC_STATUSES.has(status)) {
    fail(file, undefined, `invalid Status "${status}" (expected ${[...DOC_STATUSES].join(", ")})`);
  }

  const reviewed = metadataValue(source, "Last reviewed");
  if (reviewed && !DATE.test(reviewed)) {
    fail(file, undefined, `Last reviewed must be YYYY-MM-DD, got "${reviewed}"`);
  }

  if (status === "Superseded" && !/Superseded by:/i.test(source)) {
    fail(file, undefined, "status is Superseded but no `Superseded by:` line is present");
  }

  if (isUnder(file, REPORTS_DIR)) {
    for (const label of ["Snapshot", "Commit"]) {
      if (!metadataValue(source, label)) {
        fail(file, undefined, `report is missing metadata field: **${label}:**`);
      }
    }
  }
}

function validateName(file: string): void {
  const name = basename(file);
  const isReport = isUnder(file, REPORTS_DIR);

  if (isReport) {
    if (!REPORT_FILE.test(name)) {
      fail(file, undefined, "report name must be YYYY-MM-DD-slug.md");
    }
    return;
  }

  if (file === INDEX_FILE) return;
  if (!SLUG_FILE.test(name)) {
    fail(file, undefined, "file name must be lowercase kebab-case (slug.md)");
  }
}

function validateIndex(files: string[]): void {
  if (!existsSync(INDEX_FILE)) {
    errors.push(`${display(INDEX_FILE)} — missing documentation index`);
    return;
  }

  const indexed = new Set<string>();
  for (const link of collectLinks(INDEX_FILE)) {
    const raw = link.raw.replace(/^<|>$/g, "").trim();
    if (isExternal(raw) || isAbsolutePath(raw)) continue;

    const pathPart = raw.split(/[?#]/)[0];
    if (!pathPart) continue;

    try {
      indexed.add(resolve(dirname(INDEX_FILE), decodeURIComponent(pathPart)));
    } catch {
      // The link checker reports invalid encoding separately.
    }
  }

  for (const file of files) {
    if (file === INDEX_FILE || !isUnder(file, DOCS_DIR)) continue;
    if (!indexed.has(resolve(file))) {
      fail(INDEX_FILE, undefined, `index does not link ${display(file)}`);
    }
  }
}

const docFiles = walkFiles(DOCS_DIR, { extensions: [".md"] });
const rootFiles = ROOT_MARKDOWN.map((file) => resolve(ROOT, file)).filter(existsSync);
const extraFiles = EXTRA_MARKDOWN.map((file) => resolve(ROOT, file)).filter(existsSync);
const agentRuleFiles = walkFiles(AGENT_RULES_DIR, { extensions: [".md"] });
const copilotInstructionFiles = walkFiles(COPILOT_INSTRUCTIONS_DIR, { extensions: [".md"] });
const allFiles = [
  ...new Set([
    ...docFiles,
    ...rootFiles,
    ...extraFiles,
    ...agentRuleFiles,
    ...copilotInstructionFiles,
  ]),
];

for (const file of docFiles) {
  validateName(file);
  validateMetadata(file);
}

for (const file of allFiles) {
  checkLinks(file);
}

validateIndex(docFiles);

if (errors.length > 0) {
  console.error(`check:docs failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  process.exit(1);
}

console.log(
  `check:docs — ${allFiles.length} Markdown files, ${linkCount} links, metadata and index OK.`,
);
