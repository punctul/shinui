import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "..";

describe("Table (RSC Semantic Primitives)", () => {
  test("renders semantic HTML table tags properly with modern data attributes", () => {
    const { container } = render(
      <Table density="compact" stickyHeader>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow selected>
            <TableCell>Shin</TableCell>
            <TableCell tone="muted">Architect</TableCell>
            <TableCell tone="subtle">2026-10-31</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    const table = container.querySelector("table");
    expect(table?.tagName).toBe("TABLE");
    expect(container.querySelector("thead")?.tagName).toBe("THEAD");
    expect(container.querySelector("tbody")?.tagName).toBe("TBODY");
    expect(container.querySelector("[data-density='compact']")).not.toBeNull();
    expect(container.querySelector("[data-sticky-header='true']")).not.toBeNull();

    const selectedRow = container.querySelector(".shin-table-row[data-selected='true']");
    expect(selectedRow?.tagName).toBe("TR");
    expect(screen.getByText("Shin").tagName).toBe("TD");
    expect(screen.getByText("Architect").tagName).toBe("TD");

    const cells = container.querySelectorAll(".shin-table-cell");
    expect(cells[0]?.getAttribute("data-tone")).toBe("default");
    expect(cells[1]?.getAttribute("data-tone")).toBe("muted");
    expect(cells[2]?.getAttribute("data-tone")).toBe("subtle");
  });
});
