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

  it("overlays CVD patterns on patterned node bars without touching links", () => {
    const { container } = render(
      <SankeyChart
        nodes={[
          { id: "ads", label: "Ads", pattern: 1 },
          { id: "signup", label: "Signup", pattern: 4 },
          { id: "paid", label: "Paid" },
        ]}
        links={links}
      />,
    );
    const hatches = container.querySelectorAll(".shin-chart-rect-hatch");
    expect(hatches).toHaveLength(2);
    expect(hatches[0]?.getAttribute("data-pattern")).toBe("1");
    expect(hatches[1]?.getAttribute("data-pattern-kind")).toBe("dots");
    expect(container.querySelector(".shin-sankey-chart-node[data-color]")).not.toBeNull();
  });

  it("renders the loading state", () => {
    const { container } = render(<SankeyChart nodes={nodes} links={links} loading />);
    expect(container.querySelector('.shin-chart-state[data-state="loading"]')).toBeDefined();
  });

  it("defaults to plain string values and honors formatValue", () => {
    const bigNodes = [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ];
    const bigLinks = [{ source: "a", target: "b", value: 1200 }];
    const plain = render(<SankeyChart nodes={bigNodes} links={bigLinks} showDataTable />);
    expect(plain.container.querySelector(".shin-sankey-chart-link title")?.textContent).toBe(
      "A → B: 1200",
    );
    const plainTable = plain.container.querySelector(".shin-chart-data-table")?.textContent ?? "";
    expect(plainTable).toContain("1200");
    expect(plainTable).not.toContain("1,200");

    const custom = render(
      <SankeyChart
        nodes={bigNodes}
        links={bigLinks}
        formatValue={(value) => `${value} users`}
        showDataTable
      />,
    );
    expect(custom.container.querySelector(".shin-sankey-chart-link title")?.textContent).toBe(
      "A → B: 1200 users",
    );
    expect(custom.container.querySelector(".shin-chart-data-table")?.textContent).toContain(
      "1200 users",
    );
  });
});
