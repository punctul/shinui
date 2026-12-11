import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { SankeyChart } from "../SankeyChart";

const nodes = [
  { id: "ads", label: "Ads" },
  { id: "signup", label: "Signup" },
  { id: "paid", label: "Paid", color: "success" as const },
];

const links = [
  { source: "ads", target: "signup", value: 400 },
  { source: "signup", target: "paid", value: 120 },
];

describe("SankeyChart", () => {
  it("renders node bars and ribbon paths", () => {
    const { container } = render(<SankeyChart nodes={nodes} links={links} />);

    expect(container.querySelectorAll(".shin-sankey-chart-node-bar")).toHaveLength(3);
    expect(container.querySelectorAll(".shin-sankey-chart-link")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Sankey flow chart" })).toBeDefined();
  });

  it("mirrors the flows in an accessible table", () => {
    const { container } = render(
      <SankeyChart nodes={nodes} links={links} showDataTable ariaLabel="Acquisition flow" />,
    );

    expect(screen.getByRole("img", { name: "Acquisition flow" })).toBeDefined();
    const table = container.querySelector(".shin-chart-data-table");
    expect(table).toBeDefined();
    expect(table?.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(table?.textContent).toContain("Signup");
  });

  it("renders the empty state when there are no nodes", () => {
    const { container } = render(<SankeyChart nodes={[]} links={[]} />);
    expect(container.querySelector(".shin-chart-state")).toBeDefined();
  });

  it("renders the loading state", () => {
    const { container } = render(<SankeyChart nodes={nodes} links={links} loading />);
    expect(container.querySelector('.shin-chart-state[data-state="loading"]')).toBeDefined();
  });
});
