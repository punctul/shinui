import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Blockquote, Heading, InlineCode, Prose, Text, Typography } from "../index";

describe("Typography (RSC Typographic Primitives)", () => {
  it("renders Heading with semantic tag and balance classes", () => {
    render(
      <Heading level={2} data-testid="heading-test">
        Page title
      </Heading>,
    );

    const heading = screen.getByTestId("heading-test");
    expect(heading.tagName).toBe("H2");
    expect(heading.className).toContain("shin-heading");
    expect(heading.getAttribute("data-size")).toBe("h2");
    expect(heading.getAttribute("data-balance")).toBe("true");
  });

  it("supports visual size override and gradient on Heading", () => {
    render(
      <Heading level={3} size="display" gradient data-testid="heading-gradient">
        Super Title
      </Heading>,
    );

    const heading = screen.getByTestId("heading-gradient");
    expect(heading.tagName).toBe("H3");
    expect(heading.getAttribute("data-size")).toBe("display");
    expect(heading.getAttribute("data-gradient")).toBe("true");
  });

  it("renders Text with polymorphic tags and line-clamp", () => {
    render(
      <Text as="span" variant="lead" clamp={3} truncate pretty data-testid="text-test">
        Long introduction paragraph...
      </Text>,
    );

    const text = screen.getByTestId("text-test");
    expect(text.tagName).toBe("SPAN");
    expect(text.className).toContain("shin-text");
    expect(text.getAttribute("data-variant")).toBe("lead");
    expect(text.getAttribute("data-clamp")).toBe("3");
    expect(text.getAttribute("data-truncate")).toBe("true");
    expect(text.getAttribute("data-pretty")).toBe("true");
  });

  it("applies orthogonal size, tone, and weight axes on Text", () => {
    render(
      <Text variant="caption" size="lg" tone="default" weight="semibold" data-testid="text-axes">
        Overridden preset
      </Text>,
    );

    const text = screen.getByTestId("text-axes");
    expect(text.getAttribute("data-variant")).toBe("caption");
    expect(text.getAttribute("data-size")).toBe("lg");
    expect(text.getAttribute("data-tone")).toBe("default");
    expect(text.getAttribute("data-weight")).toBe("semibold");
  });

  it("renders Blockquote with citation and author", () => {
    render(
      <Blockquote author="Albert Einstein" cite="https://example.com" data-testid="quote-test">
        Imagination is more important than knowledge.
      </Blockquote>,
    );

    const quote = screen.getByTestId("quote-test");
    expect(quote.tagName).toBe("BLOCKQUOTE");
    expect(quote.className).toContain("shin-blockquote");
    expect(screen.getByText("— Albert Einstein")).toBeDefined();
  });

  it("renders InlineCode with semantic code tag", () => {
    render(<InlineCode data-testid="code-test">bun test</InlineCode>);

    const code = screen.getByTestId("code-test");
    expect(code.tagName).toBe("CODE");
    expect(code.className).toContain("shin-inline-code");
    expect(code.textContent).toBe("bun test");
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <InlineCode color="accent" data-testid="code-color">
        bun add
      </InlineCode>,
    );

    let code = screen.getByTestId("code-color");
    expect(code.getAttribute("data-color")).toBe("accent");
    expect(code.getAttribute("style")).toBeNull();

    rerender(
      <InlineCode color="#6366f1" data-testid="code-color">
        bun add
      </InlineCode>,
    );
    code = screen.getByTestId("code-color");
    expect(code.getAttribute("data-color")).toBe("custom");
    expect(code.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });

  it("exposes InlineCode through the compound Typography namespace", () => {
    render(
      <div>
        <Typography.Code data-testid="alias-code">Typography.Code</Typography.Code>
        <Typography.InlineCode data-testid="alias-inline-code">
          Typography.InlineCode
        </Typography.InlineCode>
      </div>,
    );

    expect(screen.getByTestId("alias-code").tagName).toBe("CODE");
    expect(screen.getByTestId("alias-code").className).toContain("shin-inline-code");
    expect(screen.getByTestId("alias-inline-code").tagName).toBe("CODE");
    expect(screen.getByTestId("alias-inline-code").className).toContain("shin-inline-code");
  });

  it("renders Prose container for rich markdown content", () => {
    render(
      <Prose size="lg" data-testid="prose-test">
        <p>Article paragraph content</p>
      </Prose>,
    );

    const prose = screen.getByTestId("prose-test");
    expect(prose.className).toContain("shin-prose");
    expect(prose.getAttribute("data-size")).toBe("lg");
  });

  it("supports Compound Typography namespace API", () => {
    render(
      <div>
        <Typography.H1 data-testid="comp-h1">Heading 1</Typography.H1>
        <Typography.Lead data-testid="comp-lead">Lead text</Typography.Lead>
        <Typography.Muted data-testid="comp-muted">Muted caption</Typography.Muted>
      </div>,
    );

    expect(screen.getByTestId("comp-h1").tagName).toBe("H1");
    expect(screen.getByTestId("comp-lead").getAttribute("data-variant")).toBe("lead");
    expect(screen.getByTestId("comp-muted").getAttribute("data-variant")).toBe("muted");
  });

  it("supports semantic token colors and custom colors on Heading and Text via Intent Channel", () => {
    const { rerender } = render(
      <>
        <Heading level={1} color="accent" data-testid="heading-color">
          Title
        </Heading>
        <Text color="muted" data-testid="text-color">
          Body
        </Text>
      </>,
    );

    const heading = screen.getByTestId("heading-color");
    const text = screen.getByTestId("text-color");

    expect(heading.getAttribute("data-color")).toBe("accent");
    expect(heading.style.getPropertyValue("--shin-c")).toBe("");
    expect(text.getAttribute("data-color")).toBe("muted");
    expect(text.style.getPropertyValue("--shin-c")).toBe("");

    rerender(
      <>
        <Heading level={1} color="#ff00ff" data-testid="heading-color">
          Title
        </Heading>
        <Text color="oklch(0.7 0.2 120)" data-testid="text-color">
          Body
        </Text>
      </>,
    );

    expect(heading.getAttribute("data-color")).toBe("custom");
    expect(heading.style.getPropertyValue("--shin-c")).toBe("#ff00ff");
    expect(text.getAttribute("data-color")).toBe("custom");
    expect(text.style.getPropertyValue("--shin-c")).toBe("oklch(0.7 0.2 120)");
  });
});
