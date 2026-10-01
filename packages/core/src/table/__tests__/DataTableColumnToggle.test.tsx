import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ColumnDef } from "../data";
import { DataTableColumnToggle } from "../data";

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
  email: string;
}

const columns: ColumnDef<Row>[] = [
  { id: "name", header: "Name", accessorKey: "name" },
  { id: "email", header: "Email", accessorKey: "email" },
];

const openMenu = () => {
  fireEvent.click(screen.getByRole("button", { name: /Columns/ }));
};

describe("DataTableColumnToggle", () => {
  it("renders a checkbox per column and reports toggles", () => {
    const onToggleColumn = mock();

    render(
      <DataTableColumnToggle
        columns={columns}
        hiddenColumns={new Set(["email"])}
        onToggleColumn={onToggleColumn}
      />,
    );

    openMenu();

    const checkboxes = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]?.checked).toBe(true);
    expect(checkboxes[1]?.checked).toBe(false);

    fireEvent.click(checkboxes[1]!);
    expect(onToggleColumn).toHaveBeenCalledWith("email");
  });

  it("opens the popover and closes it on Escape or an outside press", async () => {
    render(
      <DataTableColumnToggle
        columns={columns}
        hiddenColumns={new Set()}
        onToggleColumn={() => {}}
      />,
    );

    const menu = () => document.querySelector(".shin-table-column-toggle-menu");

    openMenu();
    await waitFor(() => expect(menu()?.getAttribute("data-state")).toBe("open"));

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(menu()?.getAttribute("data-state")).toBe("closed"));

    openMenu();
    await waitFor(() => expect(menu()?.getAttribute("data-state")).toBe("open"));

    fireEvent.pointerDown(document.body);
    await waitFor(() => expect(menu()?.getAttribute("data-state")).toBe("closed"));
  });

  it("exposes the checkbox list as a labelled group", () => {
    render(
      <DataTableColumnToggle
        columns={columns}
        hiddenColumns={new Set()}
        onToggleColumn={() => {}}
      />,
    );

    openMenu();
    expect(screen.getByRole("group", { name: "Columns" })).toBeDefined();
  });
});
