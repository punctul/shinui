import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { DataTable } from "../DataTable";
import { useTableQuery } from "../hooks/use-table-query";
import { parseTableQuery, serializeTableQuery } from "../query";

const options = {
  sortableColumns: ["name", "cpu"],
  pageSizeOptions: [10, 25],
  defaultSort: [{ columnId: "name", direction: "asc" as const }],
};

describe("table query", () => {
  test("drops columns, sizes, and pages the server did not allow", () => {
    const query = parseTableQuery(
      { sort: "password,-cpu,cpu", size: "100000", page: "-3", q: "x".repeat(500) },
      options,
    );
    expect(query.sort).toEqual([{ columnId: "cpu", direction: "desc" }]);
    expect(query.pageSize).toBe(10);
    expect(query.page).toBe(1);
    expect(query.filter.length).toBe(200);
    expect(parseTableQuery({ page: "1e12" }, options).page).toBe(100_000);
  });

  test("round-trips, omits defaults, and remembers a cleared sort", () => {
    const initial = parseTableQuery(new URLSearchParams(), options);
    expect(serializeTableQuery(initial, options)).toBe("");
    const changed = { page: 3, pageSize: 25, sort: [], filter: "đà nẵng" };
    const search = serializeTableQuery(changed, options);
    expect(parseTableQuery(new URLSearchParams(search), options)).toEqual(changed);
  });
});

const rows = [{ id: 1, name: "Amy" }];
const columns = [{ id: "name", header: "Name", accessorKey: "name" as const }];

function Harness({ onSearch }: { onSearch: (search: string, replace: boolean) => void }) {
  const [search, setSearch] = useState("page=3");
  const { tableProps } = useTableQuery({
    query: parseTableQuery(new URLSearchParams(search), { sortableColumns: ["name"] }),
    options: { sortableColumns: ["name"] },
    debounceMs: 10,
    onNavigate: (next, { replace }) => {
      onSearch(next, replace);
      setSearch(next);
    },
  });
  return <DataTable data={rows} columns={columns} rowCount={100} enableFiltering {...tableProps} />;
}

describe("useTableQuery", () => {
  test("a sort click navigates once, to page 1", () => {
    const onSearch = mock();
    render(<Harness onSearch={onSearch} />);
    fireEvent.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(onSearch.mock.calls).toEqual([["sort=name", false]]);
  });

  test("typing shows immediately and navigates once after the pause", async () => {
    const onSearch = mock();
    render(<Harness onSearch={onSearch} />);
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "a" } });
    fireEvent.change(input, { target: { value: "am" } });
    expect(input.value).toBe("am");
    expect(onSearch).not.toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(onSearch.mock.calls).toEqual([["q=am", true]]);
  });
});
