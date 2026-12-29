import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type ColumnDef, DataTable } from "../data";
import { getPageWindow, normalizePageSizeOptions } from "../parts/DataTablePagination";

interface UserRecord extends Record<string, unknown> {
  id: number;
  name: string;
  role: string;
  age: number;
}

const testUsers: UserRecord[] = [
  { id: 1, name: "Alice", role: "Developer", age: 28 },
  { id: 2, name: "Bob", role: "Designer", age: 34 },
  { id: 3, name: "Charlie", role: "Product Manager", age: 24 },
  { id: 4, name: "David", role: "DevOps", age: 41 },
];

const columns: ColumnDef<UserRecord>[] = [
  { id: "id", header: "ID", accessorKey: "id", width: 60 },
  { id: "name", header: "Name", accessorKey: "name", enableSorting: true },
  { id: "role", header: "Role", accessorKey: "role" },
  { id: "age", header: "Age", accessorKey: "age", align: "right" },
];

describe("DataTable Component", () => {
  test("virtualized spacers follow the rendered row height, not the estimate", () => {
    const rect = spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      height: 50,
    } as DOMRect);
    const data = Array.from({ length: 100 }, (_, id) => ({
      id,
      name: `User ${id}`,
      role: "Developer",
      age: 30,
    }));
    const { container } = render(
      <DataTable data={data} columns={columns} virtualized virtualRowHeight={32} />,
    );
    const rows = container.querySelectorAll("tbody tr[data-row-id]");
    const spacer = container.querySelector<HTMLElement>('tbody tr[role="presentation"]');
    rect.mockRestore();

    expect(spacer?.style.height).toBe(`${(100 - rows.length) * 50}px`);
    expect(container.querySelector("table")?.style.minWidth).toBe("420px");
  });

  test("renders tabular records accurately", () => {
    render(<DataTable data={testUsers} columns={columns} />);

    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.getByText("Designer")).toBeDefined();
    expect(screen.getByText("41")).toBeDefined();
  });

  test("sorts records in ascending and descending orders on header click", () => {
    render(<DataTable data={testUsers} columns={columns} enableSorting />);

    const sortButton = screen.getByRole("button", { name: /Sort by Name/i });

    // Initial click -> Ascending
    fireEvent.click(sortButton);
    let cells = screen.getAllByRole("cell");
    // Row 0 name cell: Alice
    expect(screen.getByText("Alice")).toBeDefined();

    // Second click -> Descending
    fireEvent.click(sortButton);
    // David should now be on top
    cells = screen.getAllByRole("cell");
    expect(cells[1]?.textContent).toBe("David");
  });

  test("filters data using debounced search input", async () => {
    render(<DataTable data={testUsers} columns={columns} enableFiltering />);

    const input = screen.getByRole("searchbox", { name: "Filter table" });
    fireEvent.change(input, { target: { value: "Design" } });

    await waitFor(
      () => {
        expect(screen.getByText("Bob")).toBeDefined();
        expect(screen.queryByText("Alice")).toBeNull();
      },
      { timeout: 2000 },
    );
  });

  test("stacks sticky start and end column offsets", () => {
    const stickyColumns: ColumnDef<UserRecord>[] = [
      { id: "id", header: "ID", accessorKey: "id", sticky: "start", width: 60 },
      { id: "name", header: "Name", accessorKey: "name", sticky: "start", width: 80 },
      { id: "role", header: "Role", accessorKey: "role" },
      { id: "age", header: "Age", accessorKey: "age", sticky: "end", width: 90 },
    ];

    render(<DataTable data={testUsers} columns={stickyColumns} />);

    const headers = screen.getAllByRole("columnheader") as HTMLTableCellElement[];
    expect(headers[0]?.style.insetInlineStart).toBe("0px");
    expect(headers[1]?.style.insetInlineStart).toBe("60px");
    expect(headers[3]?.style.insetInlineEnd).toBe("0px");

    const cells = screen.getAllByRole("cell") as HTMLTableCellElement[];
    expect(cells[0]?.style.insetInlineStart).toBe("0px");
    expect(cells[1]?.style.insetInlineStart).toBe("60px");
    expect(cells[3]?.style.insetInlineEnd).toBe("0px");
  });

  test("uses fixed layout and the shared fallback width for frozen columns", () => {
    const frozenColumns: ColumnDef<UserRecord>[] = [
      { id: "id", header: "ID", accessorKey: "id", sticky: "start" },
      { id: "name", header: "Name", accessorKey: "name", sticky: "start" },
      { id: "role", header: "Role", accessorKey: "role" },
    ];

    render(<DataTable data={testUsers} columns={frozenColumns} />);

    // Auto layout may widen "ID" past any declared width, pushing the second
    // frozen column under it; fixed layout keeps the computed offsets true.
    expect(screen.getByRole("table").getAttribute("data-fixed")).toBe("true");
    const headers = screen.getAllByRole("columnheader") as HTMLTableCellElement[];
    expect(headers[0]?.style.width).toBe("150px");
    expect(headers[1]?.style.width).toBe("150px");
    expect(headers[1]?.style.insetInlineStart).toBe("150px");
  });

  test("supports multi-row selection with checkboxes", () => {
    let currentSelection = new Set<string | number>();

    render(
      <DataTable
        data={testUsers}
        columns={columns}
        selectionMode="multiple"
        onSelectionChange={(keys) => {
          currentSelection = keys;
        }}
      />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    // Checkbox 0 is header "select all", Checkbox 1 is row 1 (Alice)
    fireEvent.click(checkboxes[1]!);

    expect(currentSelection.has(1)).toBe(true);

    // Click select all
    fireEvent.click(checkboxes[0]!);
    expect(currentSelection.size).toBe(4);
  });

  test("handles pagination correctly", () => {
    render(<DataTable data={testUsers} columns={columns} pageSize={2} />);

    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.getByText("Bob")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();

    expect(screen.getByRole("navigation", { name: "Table pagination" })).toBeDefined();
    const nextBtn = screen.getByRole("button", { name: "Next page" });
    expect(nextBtn.className).toContain("shin-button");
    fireEvent.click(nextBtn);

    expect(screen.getByText("Charlie")).toBeDefined();
    expect(screen.getByText("David")).toBeDefined();
    expect(screen.queryByText("Alice")).toBeNull();
  });

  test("resets pagination to the first page when sorting", () => {
    render(<DataTable data={testUsers} columns={columns} pageSize={2} enableSorting />);

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Charlie")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Sort by Name/i }));

    expect(screen.getByText("Page 1 of 2 (4 results)")).toBeDefined();
    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();
  });

  test("supports a localized pagination nav label", () => {
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        pageSize={2}
        labels={{ tablePagination: "Phân trang bảng" }}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Phân trang bảng" })).toBeDefined();
  });

  test("passes the absolute row index to cell renderers on later pages", () => {
    const indexedColumns: ColumnDef<UserRecord>[] = [
      {
        id: "position",
        header: "#",
        cell: ({ index }) => <span data-testid={`position-${index}`}>{index + 1}</span>,
      },
      { id: "name", header: "Name", accessorKey: "name" },
    ];
    render(<DataTable data={testUsers} columns={indexedColumns} pageSize={2} />);

    expect(screen.getByTestId("position-0").textContent).toBe("1");
    expect(screen.getByTestId("position-1").textContent).toBe("2");

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(screen.getByTestId("position-2").textContent).toBe("3");
    expect(screen.getByTestId("position-3").textContent).toBe("4");
  });

  test("navigates directly to page 1 from a clamped last page after dataset shrinks", () => {
    const fiveUsers: UserRecord[] = [...testUsers, { id: 5, name: "Eve", role: "QA", age: 29 }];
    const { rerender } = render(<DataTable data={fiveUsers} columns={columns} pageSize={2} />);

    // Advance to page 3 (row 5).
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Eve")).toBeDefined();

    // Shrink dataset to 4 rows (2 pages total); UI clamps to Page 2 of 2.
    rerender(<DataTable data={testUsers} columns={columns} pageSize={2} />);
    expect(screen.getByText("Charlie")).toBeDefined();

    // Clicking Previous once must navigate to page 1, not remain stuck on page 2.
    const prevBtn = screen.getByRole("button", { name: "Previous page" });
    expect(prevBtn.textContent).toContain("Previous");
    expect(prevBtn.textContent).not.toContain("Previous page");
    fireEvent.click(prevBtn);

    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();
  });

  test("renders virtual table with spacer rows", () => {
    const { container } = render(
      <DataTable
        data={testUsers}
        columns={columns}
        virtualized
        virtualRowHeight={40}
        virtualHeight={200}
      />,
    );

    const table = container.querySelector(".shin-table");
    expect(table).toBeDefined();
    expect(screen.getByText("Alice")).toBeDefined();
  });

  test("accepts a dynamic row-height resolver for virtualized rows", () => {
    const dynamicUsers: UserRecord[] = Array.from({ length: 200 }, (_, index) => ({
      id: index + 1,
      name: `User ${index + 1}`,
      role: index % 2 === 0 ? "Developer" : "Designer",
      age: 20 + (index % 50),
    }));

    const { container } = render(
      <DataTable
        data={dynamicUsers}
        columns={columns}
        virtualized
        virtualRowHeight={(_row, index) => (index % 2 === 0 ? 40 : 80)}
        virtualHeight={240}
      />,
    );

    expect(container.querySelectorAll(".shin-table-body tr[data-row-id]").length).toBeLessThan(30);
    expect(screen.getByText("User 1")).toBeDefined();
  });

  test("renders and toggles expandable detail rows", async () => {
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        renderExpandedRow={(row) => <div>Details for {row.name}</div>}
      />,
    );

    const expandButtons = screen.getAllByRole("button", { name: "Expand row" });
    expect(expandButtons).toHaveLength(4);

    fireEvent.click(expandButtons[0]!);
    expect(screen.getByText("Details for Alice")).toBeDefined();
    expect(screen.getAllByRole("button", { name: "Collapse row" })).toHaveLength(1);

    const detailId = expandButtons[0]!.getAttribute("aria-controls");
    expect(detailId).toBeTruthy();
    expect(document.getElementById(detailId!)).not.toBeNull();
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("6");

    // The detail row owns a row index and subsequent data rows shift by one.
    const bodyRows = Array.from(document.querySelectorAll("tbody tr"));
    expect(bodyRows[0]?.getAttribute("aria-rowindex")).toBe("2");
    expect(bodyRows[1]?.getAttribute("aria-rowindex")).toBe("3");
    expect(bodyRows[2]?.getAttribute("aria-rowindex")).toBe("4");
    expect(bodyRows[2]?.textContent).toContain("Bob");

    fireEvent.click(screen.getByRole("button", { name: "Collapse row" }));
    // The detail row stays mounted during the expand-exit window.
    expect(screen.getByText("Details for Alice")).toBeDefined();
    await waitFor(() => expect(screen.queryByText("Details for Alice")).toBeNull(), {
      timeout: 2000,
    });
  });

  test("hides columns listed in hiddenColumns", () => {
    render(
      <DataTable data={testUsers} columns={columns} defaultHiddenColumns={new Set(["age"])} />,
    );

    expect(screen.queryByText("Age")).toBeNull();
    expect(screen.queryByText("28")).toBeNull();
    expect(screen.getByText("Alice")).toBeDefined();
  });

  test("exposes keyboard-accessible column resizers", () => {
    render(<DataTable data={testUsers} columns={columns} enableColumnResizing />);

    expect(screen.getAllByRole("separator")).toHaveLength(columns.length);

    const idSeparator = screen.getByRole("separator", {
      name: /Resize column ID/i,
    });
    expect(idSeparator.getAttribute("aria-orientation")).toBe("vertical");
    expect(idSeparator.getAttribute("aria-valuenow")).toBe("60");
    expect(idSeparator.getAttribute("aria-valuemin")).toBe("60");
    expect(idSeparator.getAttribute("aria-valuemax")).toBe("800");

    fireEvent.keyDown(idSeparator, { key: "ArrowRight" });

    expect(idSeparator.getAttribute("aria-valuenow")).toBe("76");
    expect(idSeparator.closest("th")?.style.width).toBe("76px");
  });

  test("marks the wrapper data-resizing during a drag and clears it on release", () => {
    const { container } = render(
      <DataTable data={testUsers} columns={columns} enableColumnResizing />,
    );
    const wrapper = container.querySelector(".shin-data-table-wrapper") as HTMLElement;
    const separator = screen.getByRole("separator", { name: /Resize column ID/i });

    expect(wrapper.getAttribute("data-resizing")).toBeNull();

    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    expect(wrapper.getAttribute("data-resizing")).toBe("true");

    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 150 });
    fireEvent.pointerUp(separator, { pointerId: 1, clientX: 150 });
    expect(wrapper.getAttribute("data-resizing")).toBeNull();
    // Delta +50 commits the drag (60 -> 110) and re-renders the header width.
    expect(separator.closest("th")?.style.width).toBe("110px");
    expect(separator.getAttribute("aria-valuenow")).toBe("110");
  });

  test("restores pre-drag width on pointercancel and never writes aria-valuenow onto th", () => {
    render(<DataTable data={testUsers} columns={columns} enableColumnResizing />);
    const separator = screen.getByRole("separator", { name: /Resize column ID/i });
    const header = separator.closest("th") as HTMLElement;

    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 150 });
    fireEvent.pointerCancel(separator, { pointerId: 1 });

    expect(header.getAttribute("aria-valuenow")).toBeNull();
    expect(separator.getAttribute("aria-valuenow")).toBe("60");
    expect(header.style.width).toBe("60px");
  });

  test("starts an undeclared-width resize from the rendered header width", () => {
    render(<DataTable data={testUsers} columns={columns} enableColumnResizing />);
    const separator = screen.getByRole("separator", { name: /Resize column Name/i });
    const header = separator.closest("th") as HTMLElement;
    header.getBoundingClientRect = () =>
      ({
        width: 300,
        height: 40,
        left: 0,
        top: 0,
        right: 300,
        bottom: 40,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 150 });
    fireEvent.pointerUp(separator, { pointerId: 1, clientX: 150 });

    // 300px rendered width + 50px drag, not the 150px fallback + 50px.
    expect(header.style.width).toBe("350px");
    expect(separator.getAttribute("aria-valuenow")).toBe("350");
  });

  test("starts an undeclared-width keyboard resize from the rendered header width", () => {
    render(<DataTable data={testUsers} columns={columns} enableColumnResizing />);
    const separator = screen.getByRole("separator", { name: /Resize column Name/i });
    const header = separator.closest("th") as HTMLElement;
    header.getBoundingClientRect = () =>
      ({
        width: 300,
        height: 40,
        left: 0,
        top: 0,
        right: 300,
        bottom: 40,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.keyDown(separator, { key: "ArrowRight" });

    // 300px rendered width + 16px step, not the 150px fallback + 16px.
    expect(separator.getAttribute("aria-valuenow")).toBe("316");
    expect(header.style.width).toBe("316px");
  });

  test("shifts trailing frozen columns while dragging a frozen column", async () => {
    const frozenColumns: ColumnDef<UserRecord>[] = [
      { id: "id", header: "ID", accessorKey: "id", sticky: "start", width: 60, maxWidth: 200 },
      { id: "name", header: "Name", accessorKey: "name", sticky: "start", width: 80 },
      { id: "role", header: "Role", accessorKey: "role" },
    ];

    render(<DataTable data={testUsers} columns={frozenColumns} enableColumnResizing />);

    const separators = screen.getAllByRole("separator");
    const firstSeparator = separators[0] as HTMLElement;
    const headers = screen.getAllByRole("columnheader") as HTMLTableCellElement[];
    expect(headers[0]?.style.insetInlineStart).toBe("0px");
    expect(headers[1]?.style.insetInlineStart).toBe("60px");

    fireEvent.pointerDown(firstSeparator, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(firstSeparator, { pointerId: 1, clientX: 150 });

    await waitFor(() => expect(headers[1]?.style.insetInlineStart).toBe("110px"));
    // Data cells stay in sync with the header preview so the columns don't overlap.
    const firstRowCells = document.querySelectorAll("tbody tr:first-child td");
    expect((firstRowCells[1] as HTMLElement).style.insetInlineStart).toBe("110px");

    fireEvent.pointerUp(firstSeparator, { pointerId: 1, clientX: 150 });
    expect(headers[1]?.style.insetInlineStart).toBe("110px");
  });

  test("double-click restores the declared width when content cannot be measured", () => {
    render(<DataTable data={testUsers} columns={columns} enableColumnResizing />);
    const separator = screen.getByRole("separator", { name: /Resize column Name/i });

    fireEvent.dblClick(separator);

    // The test env has no 2d canvas, so auto-fit degrades to the declared
    // width: `name` declares none -> the 150px default.
    expect(separator.closest("th")?.style.width).toBe("150px");
    expect(separator.getAttribute("aria-valuenow")).toBe("150");
  });

  test("uses global row ids across pages when rows have no explicit id", () => {
    const rows = [{ name: "P1" }, { name: "P2" }, { name: "P3" }, { name: "P4" }];
    const cols: ColumnDef<Record<string, unknown>>[] = [
      { id: "name", header: "Name", accessorKey: "name" },
    ];

    const warn = spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(
        <DataTable
          data={rows}
          columns={cols}
          selectionMode="multiple"
          pageSize={2}
          enableSorting={false}
        />,
      );
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("falling back to row indexes"));
    } finally {
      warn.mockRestore();
    }

    const rowIds = () =>
      Array.from(document.querySelectorAll("[data-row-id]")).map((el) =>
        el.getAttribute("data-row-id"),
      );
    const rowIndexes = () =>
      Array.from(document.querySelectorAll("tbody tr")).map((el) =>
        el.getAttribute("aria-rowindex"),
      );

    expect(rowIds()).toEqual(["0", "1"]);
    expect(rowIndexes()).toEqual(["2", "3"]);

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    // Page 2 must not reuse page 1's ids/row indices.
    expect(rowIds()).toEqual(["2", "3"]);
    expect(rowIndexes()).toEqual(["4", "5"]);
  });
});

describe("DataTable controlled data operations", () => {
  test("renders an accessible caption", () => {
    render(<DataTable data={testUsers} columns={columns} caption="Team members" />);
    const caption = screen.getByText("Team members");
    expect(caption.tagName).toBe("CAPTION");
  });

  test("forwards default sort descriptors", () => {
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        defaultSortDescriptors={[{ columnId: "age", direction: "asc" }]}
      />,
    );

    const firstDataRow = screen.getAllByRole("row")[1];
    expect(firstDataRow?.textContent).toContain("Charlie");
  });

  test("supports controlled sorting", () => {
    const onSortChange = mock();
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        sortDescriptors={[{ columnId: "name", direction: "asc" }]}
        onSortChange={onSortChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Sort by Name/i }));
    expect(onSortChange).toHaveBeenCalledWith([{ columnId: "name", direction: "desc" }]);
  });
});

/**
 * Sort FLIP regression suite (`animateSort`).
 *
 * The inverse offset must be applied to each row's CELLS, never to the row
 * itself: CSS `transform` is not rendered on `display: table-row` boxes in
 * Chromium and WebKit, so row-level transforms silently animate nothing there.
 *
 * happy-dom has no layout engine, so `offsetTop` is patched to read from a
 * per-test map keyed by `data-row-id`. The getter lives on `HTMLElement`'s
 * prototype, which means the mount-time baseline snapshot uses the same map.
 */
describe("DataTable animateSort (FLIP)", () => {
  const ROW_HEIGHT = 20;
  /** rowId (stringified) -> vertical offset, served to the offsetTop getter. */
  let offsetsById: Map<string, number>;
  let restoreOffsetStub: () => void;

  const domOrder = (rows: UserRecord[]) => {
    const map = new Map<string, number>();
    rows.forEach((row, index) => {
      map.set(String(row.id), index * ROW_HEIGHT);
    });
    return map;
  };

  /** Ascending by age: Charlie, Alice, Bob, David (testUsers: 24/28/34/41). */
  const AGE_ASC = [testUsers[2]!, testUsers[0]!, testUsers[1]!, testUsers[3]!];
  /** Descending by age: David, Bob, Alice, Charlie. */
  const AGE_DESC = [testUsers[3]!, testUsers[1]!, testUsers[0]!, testUsers[2]!];

  beforeEach(() => {
    offsetsById = domOrder(testUsers);
    const elementProto = HTMLElement.prototype;
    const baseline = Object.getOwnPropertyDescriptor(elementProto, "offsetTop");
    const baselineGet = baseline?.get;
    Object.defineProperty(elementProto, "offsetTop", {
      configurable: true,
      get(this: HTMLElement) {
        const id = this.dataset.rowId;
        const offset = id !== undefined ? offsetsById.get(id) : undefined;
        if (offset !== undefined) return offset;
        return baselineGet?.call(this) ?? 0;
      },
    });
    restoreOffsetStub = () => {
      if (baseline) {
        Object.defineProperty(elementProto, "offsetTop", baseline);
      } else {
        Reflect.deleteProperty(elementProto, "offsetTop");
      }
    };
  });

  afterEach(() => {
    restoreOffsetStub();
  });

  const row = (id: number) =>
    document.querySelector<HTMLTableRowElement>(`tbody tr[data-row-id="${id}"]`);

  const cellTransform = (id: number) => row(id)?.cells[1]?.style.transform ?? "";

  /** Flushed after each sort pass: the env maps rAF to a 16ms timeout. */
  const flushReleaseFrames = async () => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
  };

  const clickSortByAge = () => {
    fireEvent.click(screen.getByRole("button", { name: "Sort by Age" }));
  };

  test("glides rows via cell transforms and never transforms the row", async () => {
    const { container } = render(<DataTable data={testUsers} columns={columns} animateSort />);

    expect(container.querySelector("table.shin-table")?.getAttribute("data-animate-sort")).toBe(
      "true",
    );

    offsetsById = domOrder(AGE_ASC);
    clickSortByAge();

    // The row itself stays untouched: a `transform` on `display: table-row`
    // renders nothing in Chromium/WebKit.
    expect(row(1)?.style.transform).toBe("");

    // Age asc: Charlie, Alice, Bob, David.
    expect(cellTransform(1)).toBe("translateY(-20px)"); // 0 -> 20
    expect(cellTransform(2)).toBe("translateY(-20px)"); // 20 -> 40
    expect(cellTransform(3)).toBe("translateY(40px)"); // 40 -> 0
    expect(cellTransform(4)).toBe(""); // 60 -> 60 (stays put)

    await flushReleaseFrames();

    expect(cellTransform(1)).toBe("");
    expect(cellTransform(2)).toBe("");
    expect(cellTransform(3)).toBe("");
    expect(cellTransform(4)).toBe("");
  });

  test("cancels the previous pass's release frames and re-inverts on rapid re-sort", () => {
    render(<DataTable data={testUsers} columns={columns} animateSort />);

    offsetsById = domOrder(AGE_ASC);
    clickSortByAge();

    // Re-sort before the release frames run: the new pass must cancel them and
    // invert from the committed (asc) offsets, not the still-cleared ones.
    const cancelSpy = spyOn(globalThis, "cancelAnimationFrame");
    try {
      offsetsById = domOrder(AGE_DESC);
      clickSortByAge();

      // Desc: David, Bob, Alice, Charlie. Deltas come from the asc snapshot:
      // id3 0 -> 60, id4 60 -> 0, id1/id2 keep a -20/+20 swing.
      expect(cellTransform(1)).toBe("translateY(-20px)");
      expect(cellTransform(2)).toBe("translateY(20px)");
      expect(cellTransform(3)).toBe("translateY(-60px)");
      expect(cellTransform(4)).toBe("translateY(60px)");
      expect(cancelSpy.mock.calls.length).toBeGreaterThan(0);
    } finally {
      cancelSpy.mockRestore();
    }
  });

  test("page changes re-snapshot offsets without animating", async () => {
    render(<DataTable data={testUsers} columns={columns} pageSize={2} animateSort />);

    offsetsById = domOrder(AGE_ASC);
    clickSortByAge();
    // Sorted page 1 = Charlie (id3), Alice (id1). id3 is newly mounted by the
    // sort (no baseline) so it appears without animation; id1 glides.
    expect(cellTransform(3)).toBe("");
    expect(cellTransform(1)).toBe("translateY(-20px)");
    await flushReleaseFrames();

    // Sorted asc page 2 = Bob (id2), David (id4). A page navigation must not
    // animate; offsets are only re-baselined.
    offsetsById.set("2", 0);
    offsetsById.set("4", ROW_HEIGHT);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(screen.getByText("Bob")).toBeDefined();
    expect(screen.getByText("David")).toBeDefined();
    expect(cellTransform(2)).toBe("");
    expect(cellTransform(4)).toBe("");
  });

  test("row expansion shifts re-snapshot offsets without animating", () => {
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        animateSort
        renderExpandedRow={(row) => <div>Details for {row.name}</div>}
      />,
    );

    // Expanding inserts a detail row and shifts everything below it; the
    // expansion itself animates via grid-template-rows, so the FLIP pass must
    // stay silent.
    fireEvent.click(screen.getAllByRole("button", { name: "Expand row" })[0]!);
    expect(screen.getByText("Details for Alice")).toBeDefined();
    expect(cellTransform(1)).toBe("");
    expect(cellTransform(2)).toBe("");
  });

  test("skips the animation under prefers-reduced-motion", () => {
    const original = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query: string) =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          onchange: null,
          addListener() {},
          removeListener() {},
          addEventListener() {},
          removeEventListener() {},
          dispatchEvent: () => false,
        }) as unknown as MediaQueryList,
    });
    try {
      render(<DataTable data={testUsers} columns={columns} animateSort />);

      offsetsById = domOrder(AGE_ASC);
      clickSortByAge();

      expect(cellTransform(1)).toBe("");
      expect(cellTransform(3)).toBe("");
    } finally {
      Object.defineProperty(window, "matchMedia", { configurable: true, value: original });
    }
  });

  test("animates nothing by default", () => {
    render(<DataTable data={testUsers} columns={columns} />);

    expect(
      document.querySelector("table.shin-table")?.getAttribute("data-animate-sort"),
    ).toBeNull();

    offsetsById = domOrder(AGE_ASC);
    clickSortByAge();

    expect(cellTransform(1)).toBe("");
    expect(cellTransform(3)).toBe("");
    expect(row(1)?.cells[1]?.style.transition).toBe("");
  });

  test("renders toolbar actions and toggles column visibility", async () => {
    render(
      <DataTable
        data={testUsers}
        columns={columns}
        enableColumnVisibility
        toolbarActions={<button type="button">Export CSV</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "Export CSV" })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: /Columns/ }));

    const roleCheckbox = await screen.findByRole("checkbox", { name: "Role" });
    fireEvent.click(roleCheckbox);

    await waitFor(() => {
      expect(screen.queryByRole("columnheader", { name: "Role" })).toBeNull();
      expect(screen.getByRole("columnheader", { name: "Name" })).toBeDefined();
    });
  });

  test("marks loading tables with aria-busy and data-loading while keeping rows visible", () => {
    const { container } = render(<DataTable data={testUsers} columns={columns} loading />);
    const table = container.querySelector("table");
    expect(table?.getAttribute("aria-busy")).toBe("true");
    expect(table?.getAttribute("data-loading")).toBe("true");
  });

  test("keeps selection cells sticky with start offset in virtualized mode with sticky start columns", () => {
    const stickyColumns = columns.map((col, index) =>
      index === 0 ? { ...col, sticky: "start" as const } : col,
    );
    const { container } = render(
      <DataTable
        data={testUsers}
        columns={stickyColumns}
        selectionMode="multiple"
        virtualized
        virtualHeight={200}
      />,
    );
    const selectionCells = container.querySelectorAll<HTMLElement>("td.shin-table-selection-cell");
    expect(selectionCells.length).toBeGreaterThan(0);
    expect(selectionCells[0]?.getAttribute("data-sticky")).toBe("start");
    expect(selectionCells[0]?.style.insetInlineStart).toBe("0px");
  });

  test("maps legacy right alignment to logical end and marks numeric cells", () => {
    const aligned: ColumnDef<UserRecord>[] = [
      { id: "name", header: "Name", accessorKey: "name", align: "start" },
      { id: "age", header: "Age", accessorKey: "age", align: "right", numeric: true },
    ];
    const { container } = render(
      <DataTable data={testUsers} columns={aligned} selectionMode="multiple" />,
    );
    const heads = container.querySelectorAll(".shin-table-head");
    const ageHead = Array.from(heads).find((head) => head.textContent?.includes("Age"));
    expect(ageHead?.getAttribute("data-align")).toBe("end");
    expect(ageHead?.getAttribute("data-numeric")).toBe("true");
    const ageCell = Array.from(container.querySelectorAll(".shin-table-cell")).find(
      (cell) => cell.textContent === "28",
    );
    expect(ageCell?.getAttribute("data-align")).toBe("end");
    expect(ageCell?.getAttribute("data-numeric")).toBe("true");
    expect(ageCell?.getAttribute("style") ?? "").not.toContain("text-align");
    expect(container.querySelectorAll("label.shin-table-selection-target").length).toBeGreaterThan(
      1,
    );
  });
});

describe("DataTable pagination UX", () => {
  const manyUsers: UserRecord[] = Array.from({ length: 20 }, (_, index) => ({
    id: index + 1,
    name: `User ${String(index + 1).padStart(2, "0")}`,
    role: index % 2 === 0 ? "Developer" : "Designer",
    age: 20 + index,
  }));

  test("normalizes page size options and windows page numbers", () => {
    expect(normalizePageSizeOptions([0, -5, 10, 2.5, 10, 25, 5])).toEqual([5, 10, 25]);
    expect(normalizePageSizeOptions(undefined)).toEqual([]);
    expect(getPageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageWindow(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(getPageWindow(2, 10)).toEqual([1, 2, 3, 4, "ellipsis", 10]);
    expect(getPageWindow(3, 10)).toEqual([1, 2, 3, 4, "ellipsis", 10]);
    expect(getPageWindow(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    expect(getPageWindow(8, 10)).toEqual([1, "ellipsis", 7, 8, 9, 10]);
    expect(getPageWindow(10, 10)).toEqual([1, "ellipsis", 7, 8, 9, 10]);
  });

  test("renders the rows-per-page selector and updates uncontrolled page size", () => {
    const { container } = render(
      <DataTable data={manyUsers} columns={columns} pageSizeOptions={[5, 2]} />,
    );

    // Uncontrolled page size starts from the smallest positive option.
    expect(screen.getByText("Page 1 of 10 (20 results)")).toBeDefined();
    expect(screen.getByText("User 01")).toBeDefined();
    expect(screen.queryByText("User 03")).toBeNull();
    const select = screen.getByRole("combobox", { name: "Rows per page" }) as HTMLSelectElement;
    expect(select.value).toBe("2");
    expect(Array.from(select.options).map((option) => option.value)).toEqual(["2", "5"]);

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 10 (20 results)")).toBeDefined();

    fireEvent.change(select, { target: { value: "5" } });
    expect(select.value).toBe("5");
    expect(screen.getByText("Page 1 of 4 (20 results)")).toBeDefined();
    expect(screen.getByText("User 05")).toBeDefined();
    expect(screen.queryByText("User 06")).toBeNull();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(5);
  });

  test("supports defaultPageSize without a selector and renders the footer for totalPages 1 with a selector", () => {
    const first = render(<DataTable data={testUsers} columns={columns} defaultPageSize={2} />);
    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Rows per page" })).toBeNull();
    expect(screen.getByRole("navigation", { name: "Table pagination" })).toBeDefined();
    first.unmount();

    const single = render(<DataTable data={testUsers} columns={columns} defaultPageSize={10} />);
    expect(single.container.querySelector(".shin-table-pagination")).toBeNull();
    single.unmount();

    const withSelector = render(
      <DataTable
        data={testUsers}
        columns={columns}
        defaultPageSize={10}
        pageSizeOptions={[2, 4, 10]}
      />,
    );
    expect(screen.getByText("Page 1 of 1 (4 results)")).toBeDefined();
    expect(screen.getByRole("combobox", { name: "Rows per page" })).toBeDefined();
    expect(withSelector.container.querySelector(".shin-table-pagination")).not.toBeNull();
    expect(screen.queryByRole("navigation", { name: "Table pagination" })).toBeNull();
    const select = screen.getByRole("combobox", { name: "Rows per page" }) as HTMLSelectElement;
    expect(Array.from(select.options).map((option) => option.value)).toEqual(["2", "4", "10"]);
  });

  test("calls onPageSizeChange and resets to page 1 when page size changes", () => {
    const onPageSizeChange = mock((_size: number) => {});
    const onPageChange = mock((_page: number) => {});
    const { rerender } = render(
      <DataTable
        data={manyUsers}
        columns={columns}
        pageSize={2}
        pageSizeOptions={[2, 5]}
        onPageSizeChange={onPageSizeChange}
        onPageChange={onPageChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByText("Page 2 of 10 (20 results)")).toBeDefined();

    fireEvent.change(screen.getByRole("combobox", { name: "Rows per page" }), {
      target: { value: "5" },
    });
    expect(onPageSizeChange).toHaveBeenCalledWith(5);
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    // Controlled pageSize stays 2 until the consumer updates it, but the page resets.
    expect(screen.getByText("Page 1 of 10 (20 results)")).toBeDefined();

    rerender(
      <DataTable
        data={manyUsers}
        columns={columns}
        pageSize={5}
        pageSizeOptions={[2, 5]}
        onPageSizeChange={onPageSizeChange}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText("Page 1 of 4 (20 results)")).toBeDefined();
    expect(screen.getByText("User 05")).toBeDefined();
  });

  test("renders numbered pages, ellipses, and updates content and aria-current", () => {
    render(<DataTable data={manyUsers} columns={columns} pageSize={2} />);

    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 2" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Page 4" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Page 10" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Page 5" })).toBeNull();
    expect(screen.getAllByText("More pages")).toHaveLength(1);
    expect(screen.getByText("User 01")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Page 4" }));
    expect(screen.getByText("Page 4 of 10 (20 results)")).toBeDefined();
    expect(screen.getByRole("button", { name: "Page 4" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByText("User 07")).toBeDefined();
    expect(screen.queryByText("User 01")).toBeNull();
    expect(screen.getByRole("button", { name: "Page 3" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Page 5" })).toBeDefined();
    expect(screen.getAllByText("More pages")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Page 10" }));
    expect(screen.getByText("Page 10 of 10 (20 results)")).toBeDefined();
    expect(screen.getByText("User 20")).toBeDefined();
    expect(screen.getByRole("button", { name: "Page 7" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Page 2" })).toBeNull();
  });

  test("supports localized pagination labels and status", () => {
    render(
      <DataTable
        data={manyUsers}
        columns={columns}
        pageSize={2}
        pageSizeOptions={[2, 5]}
        labels={{
          rowsPerPage: "Số hàng mỗi trang",
          pageNumber: (page) => `Trang ${page}`,
          pageStatus: (page, total, count) => `Trang ${page}/${total} — ${count} bản ghi`,
        }}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Số hàng mỗi trang" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Trang 2" })).toBeDefined();
    expect(screen.getByText("Trang 1/10 — 20 bản ghi")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Trang 2" }));
    expect(screen.getByText("Trang 2/10 — 20 bản ghi")).toBeDefined();
  });

  test("does not render the pagination footer when virtualized", () => {
    const { container } = render(
      <DataTable
        data={testUsers}
        columns={columns}
        virtualized
        pageSizeOptions={[2, 5]}
        virtualHeight={200}
      />,
    );
    expect(container.querySelector(".shin-table-pagination")).toBeNull();
  });

  test("does not enable pagination when pageSize is 0 or pageSizeOptions is empty", () => {
    const manyUsers: UserRecord[] = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      name: `User ${index + 1}`,
      role: "Dev",
      age: 20 + index,
    }));

    const { container, rerender } = render(
      <DataTable data={manyUsers} columns={columns} pageSize={0} />,
    );
    expect(container.querySelector(".shin-table-pagination")).toBeNull();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(30);

    rerender(<DataTable data={manyUsers} columns={columns} pageSizeOptions={[]} />);
    expect(container.querySelector(".shin-table-pagination")).toBeNull();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(30);
  });

  test("updates visible columns when sticky, align, or JSX header changes", () => {
    const { container, rerender } = render(
      <DataTable
        data={testUsers}
        columns={[{ id: "name", header: <span>Users (1)</span>, accessorKey: "name" }]}
      />,
    );
    expect(container.querySelector("th")?.textContent).toContain("Users (1)");

    rerender(
      <DataTable
        data={testUsers}
        columns={[
          {
            id: "name",
            header: <span>Users (2)</span>,
            accessorKey: "name",
            sticky: "start",
            align: "end",
          },
        ]}
      />,
    );
    const th = container.querySelector("th");
    expect(th?.textContent).toContain("Users (2)");
    expect(th?.getAttribute("data-sticky")).toBe("start");
  });
});
