import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useDataTable } from "../hooks/use-data-table";

const data = [{ name: "Zed" }, { name: "Đà Nẵng" }, { name: "Amy" }];
const columns = [{ id: "name", header: "Name", accessorKey: "name" as const }];

describe("useDataTable without row ids", () => {
  test("keeps a row's id after sorting", () => {
    const { result } = renderHook(() => useDataTable({ data, columns, selectionMode: "multiple" }));
    const zed = result.current.extractRowId(result.current.rows[0]!, 0);
    act(() => result.current.selection.handleSelectRow(zed));
    act(() => result.current.sorting.handleSortClick("name", false));
    const selected = result.current.rows.filter((row, index) =>
      result.current.selection.isSelected(result.current.extractRowId(row, index)),
    );
    expect(selected).toEqual([{ name: "Zed" }]);
  });

  test("filters ignoring diacritics", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data,
        columns,
        enableFiltering: true,
        filterText: "da nang",
        filterDebounceMs: 0,
      }),
    );
    expect(result.current.rows).toEqual([{ name: "Đà Nẵng" }]);
  });

  test("gives duplicate row object references distinct fallback ids", () => {
    const shared = { name: "Same" };
    const { result } = renderHook(() => useDataTable({ data: [shared, shared], columns }));
    const first = result.current.extractRowId(result.current.rows[0]!, 0);
    const second = result.current.extractRowId(result.current.rows[1]!, 1);
    expect(first).not.toBe(second);
  });
});
