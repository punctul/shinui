import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { CopyButton } from "../copy";
import { CodeBlock, highlightCode } from "../index";

describe("CodeBlock Suite", () => {
  it("tokenizes syntax via Micro-Highlighter with safe HTML escaping", () => {
    const sample = `import { Button } from "./Button";
// Render main button
const count = 42;
function handleClick() {
  return true;
}`;

    const lines = highlightCode(sample);
    expect(lines.length).toBe(6);

    // Line 1 contains keyword "import" and string
    expect(lines[0]).toContain("shin-token-keyword");
    expect(lines[0]).toContain("shin-token-string");

    // Line 2 contains comment
    expect(lines[1]).toContain("shin-token-comment");

    // Line 3 contains number
    expect(lines[2]).toContain("shin-token-number");

    // Line 4 contains function name
    expect(lines[3]).toContain("shin-token-fn");

    // Line 5 contains literal true
    expect(lines[4]).toContain("shin-token-literal");
  });

  it("renders CodeBlock with compact density by default", () => {
    const { container } = render(<CodeBlock code="const answer = 42;" />);
    expect(container.querySelector(".shin-codeblock")?.getAttribute("data-density")).toBe(
      "compact",
    );
  });

  it("renders CodeBlock with filename header and highlighted lines", () => {
    const code = "const a = 1;\nconst b = 2;\nconst c = 3;";

    const { container } = render(
      <CodeBlock
        code={code}
        language="typescript"
        filename="app.ts"
        showLineNumbers
        highlightLines={[2]}
        data-testid="codeblock-test"
      />,
    );

    const block = screen.getByTestId("codeblock-test");
    expect(block).toBeDefined();
    expect(screen.getByText("app.ts")).toBeDefined();

    // Check pre line-numbers attribute
    const pre = container.querySelector("pre");
    expect(pre?.getAttribute("data-line-numbers")).toBe("true");

    // Check line highlighting
    const lines = container.querySelectorAll(".shin-codeblock-line");
    expect(lines.length).toBe(3);
    expect(lines[1]?.getAttribute("data-highlighted")).toBe("true");
  });

  it("renders terminal variant with macOS dots", () => {
    const { container } = render(
      <CodeBlock code="bun add @punctul/core" variant="terminal" filename="zsh" />,
    );

    const dots = container.querySelectorAll(".shin-terminal-dot");
    expect(dots.length).toBe(3);
    expect(screen.getByText("zsh")).toBeDefined();
  });

  it("renders ghost variant without a header and overlays copy", () => {
    const { container } = render(
      <CodeBlock code="const answer = 42;" variant="ghost" copyText="const answer = 42;" />,
    );

    expect(container.querySelector(".shin-codeblock-header")).toBeNull();
    expect(container.querySelector(".shin-codeblock-ghost-copy")).not.toBeNull();
  });

  it("keeps generated markup intact for function calls containing keyword-like attributes", () => {
    const line = highlightCode("export function HeroAction() {")[0] ?? "";

    expect(line).toContain('<span class="shin-token-fn">HeroAction</span>() {');
    expect(line).not.toContain("<span <span");
    expect(line).not.toContain('shin-token-keyword">class<');
  });

  it("escapes apostrophes without corrupting them via the number pass", () => {
    const line = highlightCode('const label = "it\'s fine";')[0] ?? "";

    expect(line).toContain("&apos;");
    expect(line).not.toContain('shin-token-number">039<');
  });

  it("renders CopyButton and handles click interaction", async () => {
    const { act } = await import("@testing-library/react");
    render(<CopyButton text="hello world" data-testid="copy-btn" />);

    const btn = screen.getByTestId("copy-btn");
    expect(btn.getAttribute("aria-label")).toBe("Copy code");

    await act(async () => {
      fireEvent.click(btn);
    });
    expect(btn.className).toContain("shin-button");
  });

  it("supports semantic token color and custom color on CopyButton via Intent Channel", () => {
    const { rerender } = render(
      <CopyButton text="npm install" color="accent" data-testid="copy-colored" />,
    );
    const btn = screen.getByTestId("copy-colored");
    expect(btn.getAttribute("data-color")).toBe("accent");
    expect(btn.style.getPropertyValue("--shin-c")).toBe("");

    rerender(<CopyButton text="npm install" color="#ff00ff" data-testid="copy-colored" />);
    expect(btn.getAttribute("data-color")).toBe("custom");
    expect(btn.style.getPropertyValue("--shin-c")).toBe("#ff00ff");
  });

  it("highlights escaped quotes, quoted comments, hex literals, and placeholder-like identifiers without corruption", () => {
    const sample =
      'const s = "say \\"hi\\""; // don\'t break\nconst n = 0x1f;\nconst __TOK_0__ = 42;';
    const lines = highlightCode(sample);

    expect(lines[0]).toContain('<span class="shin-token-string">');
    expect(lines[0]).toContain('<span class="shin-token-comment">// don&apos;t break</span>');
    expect(lines[1]).toContain('<span class="shin-token-number">0x1f</span>');
    expect(lines[2]).toContain("__TOK_0__");
    expect(lines[2]).toContain('<span class="shin-token-number">42</span>');
  });

  it("keeps multi-line template literals highlighted as strings", () => {
    const lines = highlightCode("const s = `line1\n// not a comment\nline2`;");

    expect(lines[0]).toContain('<span class="shin-token-keyword">const</span>');
    expect(lines[0]).toContain('<span class="shin-token-string">`line1</span>');
    expect(lines[1]).toBe('<span class="shin-token-string">// not a comment</span>');
    expect(lines[2]).toContain('<span class="shin-token-string">line2`</span>');
    expect(lines.join("")).not.toContain("shin-token-comment");
  });

  it("highlights multiline block comments and stays fast on unclosed block comments", () => {
    const multiline = highlightCode("/* line one\nconst x = 1;\nend */ const y = 2;");
    expect(multiline[0]).toBe('<span class="shin-token-comment">/* line one</span>');
    expect(multiline[1]).toBe('<span class="shin-token-comment">const x = 1;</span>');
    expect(multiline[2]).toContain('<span class="shin-token-comment">end */</span>');
    expect(multiline[2]).toContain('<span class="shin-token-keyword">const</span>');

    const start = performance.now();
    const evil = highlightCode("/* ".repeat(10_000));
    expect(evil[0]).toContain("shin-token-comment");
    expect(performance.now() - start).toBeLessThan(100);
  });
});
