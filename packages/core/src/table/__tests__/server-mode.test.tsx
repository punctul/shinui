import { describe, expect, test } from "bun:test";
import { act, render, renderHook, screen } from "@testing-library/react";
import { DataTable } from "../DataTable";
import { useDataTable } from "../hooks/use-data-table";
import type { ColumnDef } from "../table-types";

interface Row extends Record<string, unknown> {
  name: string;
}

// Deliberately out of order and without ids.
const page: Row[] = [{ name: "Zed" }, { name: "Amy" }];
const columns: ColumnDef<Row>[] = [{ id: "name", header: "Name", accessorKey: "name" }];

describe("useDataTable server mode (rowCount)", () => {
  test("shows the server page as given and counts pages from rowCount", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: page,
        columns,
        rowCount: 45,
        pageSize: 2,
        defaultPage: 3,
        enableFiltering: true,
        filterText: "nothing matches",
        defaultSortDescriptors: [{ columnId: "name", direction: "asc" }],
        filterDebounceMs: 0,
      }),
    );
    expect(result.current.rows).toEqual(page);
    expect(result.current.totalRows).toBe(45);
    expect(result.current.pagination.totalPages).toBe(23);
    expect(result.current.pagination.currentPage).toBe(3);
  });

  test("keeps fallback row ids distinct across pages", () => {
    const pages: Record<number, Row[]> = { 1: page, 2: [{ name: "Bo" }, { name: "Cy" }] };
    const { result, rerender } = renderHook(
      ({ current }: { current: number }) =>
        useDataTable({
          data: pages[current]!,
          columns,
          rowCount: 4,
          pageSize: 2,
          page: current,
          selectionMode: "multiple",
        }),
      { initialProps: { current: 1 } },
    );
    const { extractRowId } = result.current;
    act(() => result.current.selection.handleSelectRow(extractRowId(pages[1]![0]!, 0)));

    rerender({ current: 2 });

    const id = result.current.extractRowId(pages[2]![0]!, 2);
    expect(id).toBe(2);
    expect(result.current.selection.isSelected(id)).toBe(false);
  });

  test("reports server totals to users and assistive technology", () => {
    render(
      <DataTable
        data={page}
        columns={columns}
        rowCount={45}
        pageSize={2}
        defaultPage={3}
        renderExpandedRow={(row) => row.name}
        defaultExpandedKeys={new Set([4])}
      />,
    );
    expect(screen.getByText("Page 3 of 23 (45 results)")).toBeDefined();
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("47");
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.getAttribute("aria-rowindex"))).toEqual(["6", "7", "8"]);
  });
});
