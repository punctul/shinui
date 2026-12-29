import { describe, expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { DataTable } from "../DataTable";

const columns = [{ id: "name", header: "Name", accessorKey: "name" as const }];

describe("virtualized server mode", () => {
  test("virtualizes every server row and asks for the visible range", () => {
    const onRange = mock();
    const { container } = render(
      <DataTable
        data={[]}
        columns={columns}
        rowCount={250_000}
        virtualized
        selectionMode="multiple"
        onVisibleRangeChange={onRange}
      />,
    );
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("250001");
    expect(container.querySelectorAll('tr[data-pending="true"]').length).toBeGreaterThan(0);
    expect(screen.queryByText("No data available")).toBeNull();
    // Only a window is loaded, so there is no "select all".
    expect(screen.queryByRole("checkbox", { name: /Select all/ })).toBeNull();
    const range = onRange.mock.calls.at(-1)?.[0] as { start: number; end: number };
    expect(range.start).toBe(0);
    expect(range.end).toBeGreaterThan(0);
    expect(range.end).toBeLessThan(100);
  });

  test("places the loaded window at dataOffset", () => {
    const { container } = render(
      <DataTable
        data={[{ name: "Third" }]}
        columns={columns}
        rowCount={100}
        dataOffset={2}
        virtualized
      />,
    );
    const rows = [...container.querySelectorAll("tbody tr[data-index]")];
    expect(rows[0]?.getAttribute("data-pending")).toBe("true");
    expect(rows[2]?.textContent).toBe("Third");
    expect(rows[2]?.getAttribute("data-row-id")).toBe("2");
    expect(rows[3]?.getAttribute("data-pending")).toBe("true");
  });
});
