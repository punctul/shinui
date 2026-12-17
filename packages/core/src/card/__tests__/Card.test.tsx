import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from "../Card";

describe("Card (RSC Surface Primitive)", () => {
  it("renders with default styling and data attributes", () => {
    render(
      <Card data-testid="card-root">
        <CardContent>Hello Card</CardContent>
      </Card>,
    );

    const card = screen.getByTestId("card-root");
    expect(card).toBeDefined();
    expect(card.className).toContain("shin-card");
    expect(card.getAttribute("data-variant")).toBe("default");
    expect(card.getAttribute("data-density")).toBe("default");
    expect(card.getAttribute("data-orientation")).toBe("vertical");
    expect(screen.getByText("Hello Card")).toBeDefined();
  });

  it("supports custom semantic tag with as prop", () => {
    render(
      <Card as="article" data-testid="card-article">
        <CardTitle as="h2">Article Title</CardTitle>
      </Card>,
    );

    const card = screen.getByTestId("card-article");
    expect(card.tagName.toLowerCase()).toBe("article");
    const heading = screen.getByText("Article Title");
    expect(heading.tagName.toLowerCase()).toBe("h2");
  });

  it("renders all card subcomponents accurately", () => {
    render(
      <Card variant="glass" density="compact">
        <CardHeader>
          <CardTitle>Metric Card</CardTitle>
          <CardDescription>Daily performance metric</CardDescription>
        </CardHeader>
        <CardContent>Body Data</CardContent>
        <CardFooter>Action Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByText("Metric Card").className).toContain("shin-card-title");
    expect(screen.getByText("Daily performance metric").className).toContain(
      "shin-card-description",
    );
    expect(screen.getByText("Body Data").className).toContain("shin-card-content");
    expect(screen.getByText("Action Footer").className).toContain("shin-card-footer");
  });

  it("renders CardImage with media defaults and ratio override", () => {
    render(
      <Card>
        <CardImage src="/cover.jpg" alt="Cover" />
        <CardImage src="/logo.png" alt="Logo" ratio="square" />
      </Card>,
    );

    const cover = screen.getByAltText("Cover");
    expect(cover.className).toContain("shin-card-image");
    expect(cover.getAttribute("data-ratio")).toBe("video");
    expect(cover.getAttribute("loading")).toBe("lazy");
    expect(cover.getAttribute("decoding")).toBe("async");

    expect(screen.getByAltText("Logo").getAttribute("data-ratio")).toBe("square");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("wraps CardImage in a link when href is provided", () => {
    render(<CardImage src="/cover.jpg" alt="Cover" href="/projects/42" />);

    const link = screen.getByRole("link", { name: "Cover" });
    expect(link.getAttribute("href")).toBe("/projects/42");
    expect(link.className).toContain("shin-card-image-link");
    expect(link.querySelector("img")?.className).toContain("shin-card-image");
  });

  it("keeps an empty href as a link", () => {
    const { container } = render(<CardImage src="/cover.jpg" alt="Cover" href="" />);

    expect(container.querySelector("a")?.getAttribute("href")).toBe("");
  });

  it("renders the header action slot and footer alignment", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardAction>Header Action</CardAction>
        </CardHeader>
        <CardFooter align="end">Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByText("Header Action").className).toContain("shin-card-action");
    expect(screen.getByText("Footer").getAttribute("data-align")).toBe("end");
  });

  it("supports horizontal orientation", () => {
    render(<Card orientation="horizontal" data-testid="card-horizontal" />);

    expect(screen.getByTestId("card-horizontal").getAttribute("data-orientation")).toBe(
      "horizontal",
    );
  });

  it("enables interaction through the interactive flag on any variant", () => {
    const { rerender } = render(<Card data-testid="card-static" />);
    expect(screen.getByTestId("card-static").getAttribute("data-interactive")).toBeNull();

    rerender(<Card variant="glass" interactive data-testid="card-interactive" />);
    const card = screen.getByTestId("card-interactive");
    expect(card.getAttribute("data-variant")).toBe("glass");
    expect(card.getAttribute("data-interactive")).toBe("true");
  });
});
