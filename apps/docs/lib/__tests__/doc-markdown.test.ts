import { describe, expect, test } from "bun:test";
import type { DocItemView } from "../../content/types";
import { docToMarkdown } from "../doc-markdown";

const doc: DocItemView = {
  slug: "sample",
  title: "Sample",
  description: "A sample component for tests.",
  rsc: true,
  npmImport: 'import { Sample } from "@punctul/core/sample";',
  cliEject: "npx shinui add sample",
  props: [
    {
      component: "Sample",
      name: "size",
      type: "'sm' | 'md'",
      defaultValue: "'md'",
      description: "Visual size | measured in tokens",
    },
    {
      component: "Sample.Item",
      name: "onSelect",
      type: "(value: string) => void",
      description: "Called when **selected**",
      required: true,
    },
  ],
  returns: [{ name: "value", type: "string", description: "Current value" }],
  returnType: "{ value: string }",
};

describe("docToMarkdown", () => {
  test("includes install, grouped props, and escaped table cells", () => {
    const markdown = docToMarkdown(doc, "component");

    expect(markdown).toContain("# Sample");
    expect(markdown).toContain("(/docs/components/sample)");
    expect(markdown).toContain("React Server Component (RSC)");
    expect(markdown).toContain("npx shinui add sample");
    expect(markdown).toContain("### Sample");
    expect(markdown).toContain("### Sample.Item");
    expect(markdown).toContain("onSelect *");
    expect(markdown).toContain("Visual size \\| measured in tokens");
    expect(markdown).toContain("## Return value");
    expect(markdown).toContain("| value | string | Current value |");
  });

  test("omits empty optional sections and uses the docs path by default", () => {
    const { returns: _returns, ...withoutReturns } = doc;
    const markdown = docToMarkdown(withoutReturns, "hook");
    expect(markdown).toContain("Headless utility hook");
    expect(markdown).toContain("(/docs/hooks/sample)");
    expect(markdown).toContain("Signature: `{ value: string }`");
    expect(markdown).not.toContain("| value | string | Current value |");
    expect(markdown).not.toContain("## Usage notes");
  });

  test("heads a returns table even without a returnType", () => {
    const { returnType: _returnType, ...untyped } = doc;
    const markdown = docToMarkdown(untyped, "component");
    expect(markdown).toContain("## Return value\n\n");
    expect(markdown.indexOf("## Return value")).toBeLessThan(markdown.indexOf("| value |"));
  });

  test("renders usage notes as a bullet list before the source section", () => {
    const markdown = docToMarkdown({ ...doc, notes: ["First note.", "Second note."] }, "component");
    expect(markdown).toContain("## Usage notes\n\n- First note.\n- Second note.");
    expect(markdown.indexOf("## Usage notes")).toBeLessThan(markdown.indexOf("## Source"));
  });
});
