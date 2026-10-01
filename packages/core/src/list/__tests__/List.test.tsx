import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { List, ListItem } from "..";

describe("List (semantic content list)", () => {
  test("renders a ul with disc markers by default", () => {
    render(
      <List data-testid="list">
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
      </List>,
    );

    const list = screen.getByTestId("list");
    expect(list.tagName).toBe("UL");
    expect(list.getAttribute("role")).toBe("list");
    expect(list.getAttribute("data-marker")).toBe("disc");
    expect(list.getAttribute("data-orientation")).toBe("vertical");
    expect(list.getAttribute("data-density")).toBe("default");
    expect(list.getAttribute("data-tone")).toBe("default");
    expect(list.getAttribute("data-size")).toBe("md");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  test("renders an ol with decimal markers by default", () => {
    render(
      <List as="ol">
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
      </List>,
    );

    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(list.getAttribute("data-marker")).toBe("decimal");
  });

  test("exposes marker, orientation, density, tone, and size as data attributes", () => {
    render(
      <List
        marker="none"
        orientation="horizontal"
        density="compact"
        tone="muted"
        size="sm"
        aria-label="Examples"
      >
        <ListItem>One</ListItem>
      </List>,
    );

    const list = screen.getByRole("list", { name: "Examples" });
    expect(list.getAttribute("data-marker")).toBe("none");
    expect(list.getAttribute("data-orientation")).toBe("horizontal");
    expect(list.getAttribute("data-density")).toBe("compact");
    expect(list.getAttribute("data-tone")).toBe("muted");
    expect(list.getAttribute("data-size")).toBe("sm");
  });

  test("supports nested lists and merges custom classes", () => {
    render(
      <List data-testid="list" className="mt-sm">
        <ListItem className="custom-item">
          Parent
          <List>
            <ListItem>Child</ListItem>
          </List>
        </ListItem>
      </List>,
    );

    const list = screen.getByTestId("list");
    expect(list.classList.contains("shin-list")).toBe(true);
    expect(list.classList.contains("mt-sm")).toBe(true);

    const parentItem = screen.getByText("Parent");
    expect(parentItem.classList.contains("custom-item")).toBe(true);
    expect(parentItem.querySelector(".shin-list .shin-list-item")).toBeDefined();
  });

  test("forwards refs to the native root element", () => {
    const ref = createRef<HTMLOListElement>();

    render(
      <List as="ol" ref={ref}>
        <ListItem>One</ListItem>
      </List>,
    );

    expect(ref.current?.tagName).toBe("OL");
    expect(ref.current?.className).toContain("shin-list");
  });

  test("preserves an explicitly supplied role", () => {
    render(
      <List role="presentation">
        <ListItem>One</ListItem>
      </List>,
    );

    expect(screen.getByRole("presentation").getAttribute("role")).toBe("presentation");
  });
});
