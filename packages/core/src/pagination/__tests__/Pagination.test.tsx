import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Pagination } from "../index";

describe("Pagination Component", () => {
  it("renders accessible pagination navigation with page links", () => {
    render(
      <Pagination data-testid="pagination-nav">
        <Pagination.Content>
          <Pagination.Prev href="?page=1" />
          <Pagination.Item href="?page=1">1</Pagination.Item>
          <Pagination.Item href="?page=2" isActive>
            2
          </Pagination.Item>
          <Pagination.Item href="?page=3">3</Pagination.Item>
          <Pagination.Ellipsis />
          <Pagination.Item href="?page=10">10</Pagination.Item>
          <Pagination.Next href="?page=3" />
        </Pagination.Content>
      </Pagination>,
    );

    const nav = screen.getByTestId("pagination-nav");
    expect(nav.getAttribute("role")).toBe("navigation");
    expect(nav.getAttribute("aria-label")).toBe("Pagination");

    const activeItem = screen.getByText("2");
    expect(activeItem.className).toContain("shin-button");
    expect(activeItem.getAttribute("aria-current")).toBe("page");
    expect(activeItem.getAttribute("data-variant")).toBe("solid");

    const ellipsis = screen.getByText("…");
    expect(ellipsis.getAttribute("aria-hidden")).toBe("true");
  });

  it("supports button interaction mode and compact density", () => {
    render(
      <Pagination density="compact">
        <Pagination.Content>
          <Pagination.Item isActive data-testid="item-btn">
            1
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>,
    );

    const btn = screen.getByTestId("item-btn");
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.getAttribute("data-density")).toBeNull();
  });

  it("renders Prev/Next as buttons by default and as links with href", () => {
    render(
      <Pagination>
        <Pagination.Content>
          <Pagination.Prev />
          <Pagination.Next href="?page=3" />
        </Pagination.Content>
      </Pagination>,
    );

    const prev = screen.getByRole("button", { name: "Previous page" });
    expect(prev.tagName).toBe("BUTTON");

    const next = screen.getByRole("link", { name: "Next page" });
    expect(next.getAttribute("href")).toBe("?page=3");
  });

  it("supports color prop on Pagination root and individual item via Intent Channel", () => {
    const { rerender } = render(
      <Pagination color="accent" data-testid="pagination-colored">
        <Pagination.Content>
          <Pagination.Item isActive color="danger" data-testid="item-danger">
            1
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>,
    );

    let nav = screen.getByTestId("pagination-colored");
    expect(nav.getAttribute("data-color")).toBe("accent");
    expect(nav.getAttribute("style")).toBeNull();

    let item = screen.getByTestId("item-danger");
    expect(item.getAttribute("data-color")).toBe("danger");
    expect(item.getAttribute("style")).toBeNull();

    rerender(
      <Pagination color="#3b82f6" data-testid="pagination-colored">
        <Pagination.Content>
          <Pagination.Item isActive color="#ef4444" data-testid="item-danger">
            1
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>,
    );

    nav = screen.getByTestId("pagination-colored");
    expect(nav.getAttribute("data-color")).toBe("custom");
    expect(nav.style.getPropertyValue("--shin-c")).toBe("#3b82f6");

    item = screen.getByTestId("item-danger");
    expect(item.getAttribute("data-color")).toBe("custom");
    expect(item.style.getPropertyValue("--shin-c")).toBe("#ef4444");
  });

  it("lets Prev/Next render custom children instead of the default label and icon", () => {
    render(
      <Pagination>
        <Pagination.Content>
          <Pagination.Prev label="Back">
            <span data-testid="custom-prev">First</span>
          </Pagination.Prev>
          <Pagination.Next>
            <span data-testid="custom-next">Last</span>
          </Pagination.Next>
        </Pagination.Content>
      </Pagination>,
    );

    expect(screen.getByTestId("custom-prev").textContent).toBe("First");
    expect(screen.getByTestId("custom-next").textContent).toBe("Last");
    expect(screen.queryByText("Back")).toBeNull();
  });
});
