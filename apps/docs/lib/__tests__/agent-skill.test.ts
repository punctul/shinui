import { describe, expect, test } from "bun:test";
import {
  extractRelativeMarkdownLinks,
  readFrontmatterField,
  summary,
  validateSkillFrontmatterSource,
} from "../agent-skill";

describe("summary", () => {
  test("keeps the first sentence and collapses whitespace", () => {
    expect(summary("First sentence. Second sentence.")).toBe("First sentence.");
    expect(summary("  Hello \n  world  ")).toBe("Hello world");
    expect(summary("No punctuation here")).toBe("No punctuation here");
  });

  test("truncates long summaries to 177 chars plus an ellipsis", () => {
    const result = summary("a".repeat(200));
    expect(result.length).toBe(178);
    expect(result.endsWith("…")).toBe(true);
    expect(result).toBe(`${"a".repeat(177)}…`);
    expect(summary("a".repeat(180)).length).toBe(180);
  });
});

describe("readFrontmatterField", () => {
  const source = [
    "---",
    "name: shinui",
    'description: "Build ShinUI screens"',
    "---",
    "# Body",
  ].join("\n");

  test("reads unquoted and quoted fields", () => {
    expect(readFrontmatterField(source, "name")).toBe("shinui");
    expect(readFrontmatterField(source, "description")).toBe("Build ShinUI screens");
    expect(readFrontmatterField("---\nname: 'quoted'\n---\n", "name")).toBe("quoted");
  });

  test("handles CRLF and missing fields or frontmatter", () => {
    expect(readFrontmatterField("---\r\nname: shinui\r\n---\r\nbody", "name")).toBe("shinui");
    expect(readFrontmatterField(source, "license")).toBeUndefined();
    expect(readFrontmatterField("# No frontmatter", "name")).toBeUndefined();
  });
});

describe("validateSkillFrontmatterSource", () => {
  const valid = "---\nname: shinui\ndescription: Short description\n---\n# Skill\n";

  test("accepts valid frontmatter", () => {
    expect(validateSkillFrontmatterSource(valid)).toEqual([]);
  });

  test("reports missing or wrong name", () => {
    expect(validateSkillFrontmatterSource("---\ndescription: x\n---\n")).toEqual([
      'SKILL.md name must be "shinui" (found: missing)',
    ]);
    expect(validateSkillFrontmatterSource("---\nname: other\ndescription: x\n---\n")).toEqual([
      'SKILL.md name must be "shinui" (found: other)',
    ]);
  });

  test("reports missing and oversized descriptions", () => {
    expect(validateSkillFrontmatterSource("---\nname: shinui\n---\n")).toEqual([
      "SKILL.md is missing the required description",
    ]);
    const description = "d".repeat(1025);
    expect(
      validateSkillFrontmatterSource(`---\nname: shinui\ndescription: ${description}\n---\n`),
    ).toEqual(["SKILL.md description is 1025 characters; the Agent Skills limit is 1024"]);
    const atLimit = "d".repeat(1024);
    expect(
      validateSkillFrontmatterSource(`---\nname: shinui\ndescription: ${atLimit}\n---\n`),
    ).toEqual([]);
  });

  test("reports files over 500 lines", () => {
    const long = `${valid}${"\n".repeat(600)}`;
    expect(validateSkillFrontmatterSource(long)).toEqual([
      "SKILL.md must stay under 500 lines; move details into references/",
    ]);
  });
});

describe("extractRelativeMarkdownLinks", () => {
  const markdown = [
    "[Guide](guide.md)",
    "[Section](guide.md#section)",
    "[Web](https://example.com/x.md)",
    "[Http](http://example.com/x.md)",
    "[Mail](mailto:hi@example.com)",
    "[Anchor](#anchor)",
    "[Root](/docs/overview.md)",
  ].join("\n");

  test("keeps relative links and strips fragments", () => {
    expect(extractRelativeMarkdownLinks(markdown)).toEqual([
      { href: "guide.md", path: "guide.md" },
      { href: "guide.md#section", path: "guide.md" },
    ]);
  });

  test("returns no links for external, anchor, and root targets", () => {
    const onlySkipped = [
      "[Web](https://example.com)",
      "[Mail](mailto:hi@example.com)",
      "[Anchor](#top)",
      "[Root](/absolute)",
    ].join("\n");
    expect(extractRelativeMarkdownLinks(onlySkipped)).toEqual([]);
  });
});
