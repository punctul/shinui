import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { DataTable } from "../DataTable";
import type { ColumnDef } from "../table-types";
import { groupRows } from "../utils/group-rows";

interface Sale extends Record<string, unknown> {
  id: number;
  region: string;
  amount: number | null;
}

const sales: Sale[] = [
  { id: 1, region: "North", amount: 10 },
  { id: 2, region: "South", amount: null },
  { id: 3, region: "North", amount: 30 },
];

const region: ColumnDef<Sale> = { id: "region", header: "Region", accessorKey: "region" };
const amount: ColumnDef<Sale> = {
  id: "amount",
  header: "Amount",
  accessorKey: "amount",
  aggregate: "sum",
};

describe("grouping", () => {
  test("orders groups by first row and leaves empty aggregates empty", () => {
    for (const kind of ["sum", "avg", "min", "max"] as const) {
      const entries = groupRows(
        sales,
        [region],
        [region, { ...amount, aggregate: kind }],
        new Set(),
        (row, column) => row[column.accessorKey!],
      );
      const groups = entries.filter((entry) => entry.type === "group");
      expect(groups.map((g) => [g.value, g.count])).toEqual([
        ["North", 2],
        ["South", 1],
      ]);
      expect(groups[1]!.aggregates.get("amount")).toBeNull();
      expect(groups[0]!.aggregates.get("amount")).toBe(
        { sum: "40", avg: "20", min: "10", max: "30" }[kind],
      );
    }
  });

  test("renders group rows that collapse from a button", () => {
    render(<DataTable data={sales} columns={[region, amount]} groupBy={["region"]} />);
    const north = screen.getByRole("button", { name: /Region: North \(2\)/ });
    expect(north.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("6");

    fireEvent.click(north);

    expect(north.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("4");
    expect(screen.queryByText("30")).toBeNull();
    expect(screen.getByText("40")).toBeDefined();
  });

  test("works virtualized and is ignored in server mode", () => {
    const { unmount } = render(
      <DataTable data={sales} columns={[region, amount]} groupBy={["region"]} virtualized />,
    );
    expect(screen.getByRole("button", { name: /Region: South/ })).toBeDefined();
    unmount();

    render(<DataTable data={sales} columns={[region, amount]} groupBy={["region"]} rowCount={3} />);
    expect(screen.queryByRole("button", { name: /Region:/ })).toBeNull();
  });
});
