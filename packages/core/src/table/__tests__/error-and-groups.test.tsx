import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { DataTable } from "../DataTable";

const columns = [{ id: "name", header: "Name", accessorKey: "name" as const }];
const data = [
  { id: 1, name: "Amy" },
  { id: 2, name: "Bo" },
];

describe("DataTable error state", () => {
  test("replaces the empty message and offers a retry", () => {
    const onRetry = mock();
    render(
      <DataTable data={[]} columns={columns} loading error="Failed to load" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Failed to load");
    expect(screen.queryByText("No data available")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("keeps the rows already loaded", () => {
    render(<DataTable data={data} columns={columns} error="Refresh failed" />);
    expect(screen.getByText("Amy")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });
});

describe("DataTable collapsed groups", () => {
  test("can be controlled", () => {
    const onChange = mock();
    render(
      <DataTable
        data={data}
        columns={columns}
        groupBy={["name"]}
        collapsedGroups={new Set(['["Amy"]'])}
        onCollapsedGroupsChange={onChange}
      />,
    );
    const amy = screen.getByRole("button", { name: /Name: Amy/ });
    expect(amy.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(amy);
    expect([...(onChange.mock.calls[0]![0] as Set<string>)]).toEqual([]);
    expect(amy.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("virtualized server mode", () => {
  test("scrolls back to the top when the sort changes", () => {
    const props = { data, columns, rowCount: 1000, virtualized: true };
    const { rerender } = render(<DataTable {...props} sortDescriptors={[]} />);
    const region = screen.getByRole("region", { name: "Scrollable table" });
    region.scrollTop = 500;
    rerender(<DataTable {...props} sortDescriptors={[{ columnId: "name", direction: "asc" }]} />);
    expect(region.scrollTop).toBe(0);
  });
});
