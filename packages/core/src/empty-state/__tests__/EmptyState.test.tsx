import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "../index";

describe("EmptyState Component", () => {
  it("renders with title, description, and actions", () => {
    render(
      <EmptyState variant="dashed" data-testid="empty-test">
        <EmptyState.Icon data-testid="empty-icon">📂</EmptyState.Icon>
        <EmptyState.Title>No data available</EmptyState.Title>
        <EmptyState.Description>
          No records were recorded by the system during this timeframe.
        </EmptyState.Description>
        <EmptyState.Actions>
          <button type="button">Create new</button>
        </EmptyState.Actions>
      </EmptyState>,
    );

    const el = screen.getByTestId("empty-test");
    expect(el.className).toContain("shin-empty-state");
    expect(el.getAttribute("data-variant")).toBe("dashed");
    expect(screen.getByTestId("empty-icon").textContent).toBe("📂");
    expect(screen.getByText("No data available")).toBeDefined();
    const desc = screen.getByText("No records were recorded by the system during this timeframe.");
    expect(desc).toBeDefined();
    expect(desc.className).toContain("shin-empty-state-description");
    expect(screen.getByText("Create new")).toBeDefined();
  });

  it("supports minimal variant without borders", () => {
    render(
      <EmptyState variant="minimal" data-testid="empty-min">
        <EmptyState.Title>No results found</EmptyState.Title>
      </EmptyState>,
    );

    expect(screen.getByTestId("empty-min").getAttribute("data-variant")).toBe("minimal");
  });
});
