import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../Card";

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
});
