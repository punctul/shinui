import { describe, expect, mock, spyOn, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { RefObject } from "react";
import { useDataTable } from "../hooks/use-data-table";
import { useTableFiltering } from "../hooks/use-table-filtering";
import type { ColumnDef } from "../table-types";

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
  { id: 5, name: "Eve", role: "QA Engineer", age: 29 },
];

const columns: ColumnDef<UserRecord>[] = [
  {
    id: "id",
    header: "ID",
    accessorKey: "id",
    width: 60,
    minWidth: 50,
    maxWidth: 200,
  },
  { id: "name", header: "Name", accessorKey: "name", enableSorting: true },
  { id: "role", header: "Role", accessorKey: "role" },
  { id: "age", header: "Age", accessorKey: "age", align: "right" },
];

describe("useDataTable Headless Logic Hook", () => {
  test("initializes correctly with given data and columns", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
      }),
    );

    expect(result.current.rows.length).toBe(5);
    expect(result.current.totalRows).toBe(5);
    expect(result.current.selection.selectedKeys.size).toBe(0);
    expect(result.current.sorting.sortDescriptors.length).toBe(0);
  });

  test("columnsKey reruns sorting when an accessor closure changes", () => {
    const rows = [
      { id: 1, a: 2, b: 1 },
      { id: 2, a: 1, b: 2 },
    ];
    const { result, rerender } = renderHook(
      ({ field, key }: { field: "a" | "b"; key: string }) =>
        useDataTable({
          data: rows,
          columns: [
            {
              id: "value",
              header: "Value",
              accessorFn: (row) => row[field],
            },
          ],
          columnsKey: key,
          defaultSortDescriptors: [{ columnId: "value", direction: "asc" }],
        }),
      {
        initialProps: { field: "a", key: "a" } as {
          field: "a" | "b";
          key: string;
        },
      },
    );

    expect(result.current.rows.map((row) => row.id)).toEqual([2, 1]);

    rerender({ field: "b", key: "b" });

    expect(result.current.rows.map((row) => row.id)).toEqual([1, 2]);
  });

  test("reuses visibleColumns for inline column arrays with the same shape", () => {
    const { result, rerender } = renderHook(
      ({ id, tick }: { id: string; tick: number }) => {
        void tick;
        return useDataTable({
          data: testUsers,
          columns: [{ id, header: "Name", accessorKey: "name" }],
        });
      },
      { initialProps: { id: "name", tick: 0 } },
    );

    const first = result.current.columnVisibility.visibleColumns;
    rerender({ id: "name", tick: 1 });
    expect(result.current.columnVisibility.visibleColumns).toBe(first);

    rerender({ id: "title", tick: 2 });
    const renamed = result.current.columnVisibility.visibleColumns;
    expect(renamed).not.toBe(first);
    expect(renamed.map((column) => column.id)).toEqual(["title"]);

    act(() => {
      result.current.columnVisibility.toggleColumn("title");
    });
    expect(result.current.columnVisibility.visibleColumns).not.toBe(renamed);
    expect(result.current.columnVisibility.visibleColumns).toHaveLength(0);
  });

  test("handles single and multi-column sorting", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        enableSorting: true,
      }),
    );

    // Initial click on 'name' -> ascending
    act(() => {
      result.current.sorting.handleSortClick("name", false);
    });

    expect(result.current.sorting.sortDescriptors).toEqual([
      { columnId: "name", direction: "asc" },
    ]);
    expect(result.current.rows[0]?.name).toBe("Alice");
    expect(result.current.rows[4]?.name).toBe("Eve");

    // Second click on 'name' -> descending
    act(() => {
      result.current.sorting.handleSortClick("name", false);
    });

    expect(result.current.sorting.sortDescriptors).toEqual([
      { columnId: "name", direction: "desc" },
    ]);
    expect(result.current.rows[0]?.name).toBe("Eve");
    expect(result.current.rows[4]?.name).toBe("Alice");

    // Multi-sort with Shift + click on 'age'
    act(() => {
      result.current.sorting.handleSortClick("age", true);
    });

    expect(result.current.sorting.sortDescriptors.length).toBe(2);
    expect(result.current.sorting.sortDescriptors[1]).toEqual({
      columnId: "age",
      direction: "asc",
    });
  });

  test("handles filtering with debounced search query", async () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        enableFiltering: true,
        filterDebounceMs: 50,
      }),
    );

    act(() => {
      result.current.filtering.setFilterText("Dev");
    });

    await waitFor(() => expect(result.current.rows.length).toBe(2), { timeout: 2000 });
    expect(result.current.totalRows).toBe(2);
    expect(result.current.rows.map((r) => r.name)).toEqual(["Alice", "David"]);
  });

  test("handles sorting with missing values regardless of direction", () => {
    const rows = [
      { id: 1, name: null as unknown as string, age: 3 },
      { id: 2, name: "b", age: 1 },
      { id: 3, name: "a", age: 2 },
    ];
    const { result } = renderHook(() =>
      useDataTable({
        data: rows,
        columns: [
          { id: "name", header: "Name", accessorKey: "name" },
          { id: "age", header: "Age", accessorKey: "age" },
        ],
        defaultSortDescriptors: [{ columnId: "name", direction: "desc" }],
      }),
    );

    expect(result.current.rows.map((row) => row.id)).toEqual([2, 3, 1]);
  });

  test("calls sort accessors once per row instead of once per comparison", () => {
    const rows = Array.from({ length: 50 }, (_, index) => ({
      id: index,
      value: (index * 17) % 50,
    }));
    let calls = 0;
    const { result } = renderHook(() =>
      useDataTable({
        data: rows,
        columns: [
          {
            id: "value",
            header: "Value",
            accessorFn: (row) => {
              calls++;
              return row.value;
            },
          },
        ],
        defaultSortDescriptors: [{ columnId: "value", direction: "asc" }],
      }),
    );

    expect(result.current.rows.map((row) => row.value)).toEqual(
      rows.map((row) => row.value).toSorted((a, b) => a - b),
    );
    expect(calls).toBe(rows.length);
  });

  test("reuses memoized lowercase cell text across filter changes", async () => {
    const rows = Array.from({ length: 10 }, (_, index) => ({
      id: index,
      name: index % 2 === 0 ? `Alpha ${index}` : `Beta ${index}`,
    }));
    let calls = 0;
    const filterColumns: ColumnDef<(typeof rows)[number]>[] = [
      {
        id: "name",
        header: "Name",
        accessorFn: (row) => {
          calls++;
          return row.name;
        },
      },
    ];
    const { result } = renderHook(() =>
      useDataTable({
        data: rows,
        columns: filterColumns,
        enableFiltering: true,
        filterDebounceMs: 0,
      }),
    );

    // Lazy index skips building lowercase cell text while the query is empty.
    expect(calls).toBe(0);
    act(() => {
      result.current.filtering.setFilterText("Alpha");
    });
    await waitFor(() => expect(result.current.totalRows).toBe(5), { timeout: 2000 });
    act(() => {
      result.current.filtering.setFilterText("Beta");
    });
    await waitFor(() => expect(result.current.totalRows).toBe(5), { timeout: 2000 });
    expect(calls).toBe(rows.length);
  });

  test("handles single and multiple row selection", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        selectionMode: "multiple",
      }),
    );

    // Select row with ID 2
    act(() => {
      result.current.selection.handleSelectRow(2);
    });

    expect(result.current.selection.isSelected(2)).toBe(true);
    expect(result.current.selection.isSelected(1)).toBe(false);
    expect(result.current.selection.isAllSelected).toBe(false);
    expect(result.current.selection.isSomeSelected).toBe(true);

    // Select all
    act(() => {
      result.current.selection.handleSelectAll({
        target: { checked: true },
      } as React.ChangeEvent<HTMLInputElement>);
    });

    expect(result.current.selection.selectedKeys.size).toBe(5);
    expect(result.current.selection.isAllSelected).toBe(true);
    expect(result.current.selection.isSomeSelected).toBe(false);

    // Deselect all
    act(() => {
      result.current.selection.handleSelectAll({
        target: { checked: false },
      } as React.ChangeEvent<HTMLInputElement>);
    });

    expect(result.current.selection.selectedKeys.size).toBe(0);
    expect(result.current.selection.isAllSelected).toBe(false);
  });

  test("handles single selection mode correctly", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        selectionMode: "single",
      }),
    );

    act(() => {
      result.current.selection.handleSelectRow(1);
    });
    expect(result.current.selection.selectedKeys.has(1)).toBe(true);

    // Selecting another row clears previous
    act(() => {
      result.current.selection.handleSelectRow(3);
    });
    expect(result.current.selection.selectedKeys.has(1)).toBe(false);
    expect(result.current.selection.selectedKeys.has(3)).toBe(true);
  });

  test("handles pagination correctly", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        pageSize: 2,
      }),
    );

    expect(result.current.pagination.totalPages).toBe(3);
    expect(result.current.rows.length).toBe(2);
    expect(result.current.rows[0]?.id).toBe(1);
    expect(result.current.rows[1]?.id).toBe(2);

    // Go to next page
    act(() => {
      result.current.pagination.setCurrentPage(2);
    });

    expect(result.current.rows.length).toBe(2);
    expect(result.current.rows[0]?.id).toBe(3);
    expect(result.current.rows[1]?.id).toBe(4);

    // Last page
    act(() => {
      result.current.pagination.setCurrentPage(3);
    });

    expect(result.current.rows.length).toBe(1);
    expect(result.current.rows[0]?.id).toBe(5);
  });

  test("handles column resizing within minWidth and maxWidth boundaries", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
      }),
    );

    const initialWidth = result.current.columnResizing.columnWidths.get("id");
    expect(initialWidth).toBe(60);

    const fakeTarget = {
      setPointerCapture: () => {},
      releasePointerCapture: () => {},
      hasPointerCapture: () => true,
    };

    const pointerDown = (clientX: number) =>
      result.current.columnResizing.handleResizePointerDown(
        {
          clientX,
          pointerId: 1,
          button: 0,
          preventDefault: () => {},
          stopPropagation: () => {},
          currentTarget: fakeTarget,
        } as unknown as React.PointerEvent<HTMLDivElement>,
        "id",
        60,
      );

    // Pointer down at clientX = 100
    act(() => {
      pointerDown(100);
    });
    expect(result.current.columnResizing.resizingColumnId).toBe("id");

    // Moves preview imperatively; state is only committed on release.
    act(() => {
      result.current.columnResizing.handleResizePointerMove({
        clientX: 150,
        currentTarget: fakeTarget,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(60);

    // Release commits the final width (delta +50 -> 110)
    act(() => {
      result.current.columnResizing.handleResizePointerUp({
        pointerId: 1,
        currentTarget: fakeTarget,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(110);
    expect(result.current.columnResizing.resizingColumnId).toBeNull();

    // Over-large drag clamps to the column maxWidth (200).
    act(() => {
      pointerDown(100);
      result.current.columnResizing.handleResizePointerMove({
        clientX: 400,
        currentTarget: fakeTarget,
      } as unknown as React.PointerEvent<HTMLDivElement>);
      result.current.columnResizing.handleResizePointerUp({
        pointerId: 1,
        currentTarget: fakeTarget,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(200);
  });

  test("a click on the resize handle without dragging does not commit a width", () => {
    const onColumnWidthsChange = mock((_widths: Map<string, number>) => {});
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        onColumnWidthsChange,
      }),
    );

    const head = document.createElement("th");
    head.getBoundingClientRect = () =>
      ({
        width: 120,
        height: 32,
        left: 0,
        top: 0,
        right: 120,
        bottom: 32,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    const handle = document.createElement("div");
    handle.setPointerCapture = () => {};
    handle.releasePointerCapture = () => {};
    handle.hasPointerCapture = () => true;
    head.append(handle);
    document.body.append(head);

    try {
      // `role` declares no width, so startWidth comes from the measured header.
      const pointerDown = (clientX: number) =>
        result.current.columnResizing.handleResizePointerDown(
          {
            clientX,
            pointerId: 1,
            button: 0,
            preventDefault: () => {},
            stopPropagation: () => {},
            currentTarget: handle,
          } as unknown as React.PointerEvent<HTMLDivElement>,
          "role",
          150,
        );

      act(() => {
        pointerDown(100);
        result.current.columnResizing.handleResizePointerUp({
          pointerId: 1,
          currentTarget: handle,
        } as unknown as React.PointerEvent<HTMLDivElement>);
      });

      expect(onColumnWidthsChange).not.toHaveBeenCalled();
      expect(result.current.columnResizing.columnWidths.has("role")).toBe(false);
      expect(head.style.width).toBe("");

      // A real drag still commits the measured width plus the delta.
      act(() => {
        pointerDown(100);
        result.current.columnResizing.handleResizePointerMove({
          clientX: 140,
          pointerId: 1,
          currentTarget: handle,
        } as unknown as React.PointerEvent<HTMLDivElement>);
        result.current.columnResizing.handleResizePointerUp({
          pointerId: 1,
          currentTarget: handle,
        } as unknown as React.PointerEvent<HTMLDivElement>);
      });

      expect(result.current.columnResizing.columnWidths.get("role")).toBe(160);
      expect(onColumnWidthsChange).toHaveBeenCalledTimes(1);
    } finally {
      head.remove();
    }
  });

  test("resizes a column with the keyboard (Arrow / Home / End)", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    act(() => {
      result.current.columnResizing.handleResizeKeyDown(
        {
          key: "ArrowRight",
          preventDefault: () => {},
        } as unknown as React.KeyboardEvent<HTMLDivElement>,
        "id",
        60,
      );
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(76);

    act(() => {
      result.current.columnResizing.handleResizeKeyDown(
        {
          key: "End",
          preventDefault: () => {},
        } as unknown as React.KeyboardEvent<HTMLDivElement>,
        "id",
        76,
      );
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(200);

    act(() => {
      result.current.columnResizing.handleResizeKeyDown(
        {
          key: "Home",
          preventDefault: () => {},
        } as unknown as React.KeyboardEvent<HTMLDivElement>,
        "id",
        200,
      );
    });
    // `id` declares minWidth 50.
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(50);
  });

  test("double-click resets a column to its declared width", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    act(() => {
      result.current.columnResizing.setColumnWidths((prev) => new Map(prev).set("id", 400));
    });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(400);

    act(() => {
      result.current.columnResizing.handleResizeDoubleClick("id");
    });
    // `id` declares width 60 in the shared fixtures.
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(60);
  });

  test("commits whole-pixel widths (fractional drags round)", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    act(() => {
      result.current.columnResizing.handleResizePointerDown(
        {
          clientX: 100,
          pointerId: 1,
          button: 0,
          preventDefault: () => {},
          stopPropagation: () => {},
          currentTarget: {
            setPointerCapture: () => {},
            releasePointerCapture: () => {},
            hasPointerCapture: () => true,
          },
        } as unknown as React.PointerEvent<HTMLDivElement>,
        "id",
        60,
      );
      result.current.columnResizing.handleResizePointerMove({
        clientX: 101.6,
        pointerId: 1,
      } as unknown as React.PointerEvent<HTMLDivElement>);
      result.current.columnResizing.handleResizePointerUp({
        pointerId: 1,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });

    expect(result.current.columnResizing.columnWidths.get("id")).toBe(62);
    expect(Number.isInteger(result.current.columnResizing.columnWidths.get("id"))).toBe(true);
  });

  test("flips the drag delta in RTL so dragging visually-left widens", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    const rtlTarget = document.createElement("div");
    rtlTarget.style.direction = "rtl";
    document.body.append(rtlTarget);
    const ltrTarget = document.createElement("div");
    document.body.append(ltrTarget);

    try {
      const pointerDown = (target: HTMLElement, clientX: number) =>
        result.current.columnResizing.handleResizePointerDown(
          {
            clientX,
            pointerId: 1,
            button: 0,
            preventDefault: () => {},
            stopPropagation: () => {},
            currentTarget: target,
          } as unknown as React.PointerEvent<HTMLDivElement>,
          "id",
          100,
        );

      // RTL: the handle sits on the visually-left edge; dragging left
      // (clientX 100 -> 50) moves that edge left and widens the column.
      act(() => {
        pointerDown(rtlTarget, 100);
        result.current.columnResizing.handleResizePointerMove({
          clientX: 50,
          pointerId: 1,
        } as unknown as React.PointerEvent<HTMLDivElement>);
        result.current.columnResizing.handleResizePointerUp({
          pointerId: 1,
        } as unknown as React.PointerEvent<HTMLDivElement>);
      });
      expect(result.current.columnResizing.columnWidths.get("id")).toBe(150);

      // LTR stays unchanged: the same gesture shrinks the column.
      act(() => {
        pointerDown(ltrTarget, 100);
        result.current.columnResizing.handleResizePointerMove({
          clientX: 50,
          pointerId: 1,
        } as unknown as React.PointerEvent<HTMLDivElement>);
        result.current.columnResizing.handleResizePointerUp({
          pointerId: 1,
        } as unknown as React.PointerEvent<HTMLDivElement>);
      });
      expect(result.current.columnResizing.columnWidths.get("id")).toBe(50);
    } finally {
      rtlTarget.remove();
      ltrTarget.remove();
    }
  });

  test("keyboard resizing uses a coarse Shift step and flips arrows in RTL", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    const rtlTarget = document.createElement("div");
    rtlTarget.style.direction = "rtl";
    document.body.append(rtlTarget);

    try {
      act(() => {
        result.current.columnResizing.handleResizeKeyDown(
          {
            key: "ArrowRight",
            shiftKey: true,
            preventDefault: () => {},
          } as unknown as React.KeyboardEvent<HTMLDivElement>,
          "id",
          60,
        );
      });
      // Shift = coarse 64px step.
      expect(result.current.columnResizing.columnWidths.get("id")).toBe(124);

      // In RTL ArrowRight narrows (the inline-end edge moves right).
      act(() => {
        result.current.columnResizing.handleResizeKeyDown(
          {
            key: "ArrowRight",
            preventDefault: () => {},
            currentTarget: rtlTarget,
          } as unknown as React.KeyboardEvent<HTMLDivElement>,
          "id",
          124,
        );
      });
      expect(result.current.columnResizing.columnWidths.get("id")).toBe(108);

      act(() => {
        result.current.columnResizing.handleResizeKeyDown(
          {
            key: "ArrowLeft",
            preventDefault: () => {},
            currentTarget: rtlTarget,
          } as unknown as React.KeyboardEvent<HTMLDivElement>,
          "id",
          108,
        );
      });
      expect(result.current.columnResizing.columnWidths.get("id")).toBe(124);
    } finally {
      rtlTarget.remove();
    }
  });

  test("supports controlled widths with onColumnWidthsChange", () => {
    let latest: Map<string, number> | undefined;
    const onColumnWidthsChange = mock((widths: Map<string, number>) => {
      latest = widths;
    });

    const { result, rerender } = renderHook(
      ({ widths }: { widths: Map<string, number> }) =>
        useDataTable({
          data: testUsers,
          columns,
          columnWidths: widths,
          onColumnWidthsChange,
        }),
      { initialProps: { widths: new Map([["id", 100]]) } },
    );

    // Controlled value wins over the declared width (60).
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(100);

    const target = {
      setPointerCapture: () => {},
      releasePointerCapture: () => {},
      hasPointerCapture: () => true,
    };
    act(() => {
      result.current.columnResizing.handleResizePointerDown(
        {
          clientX: 100,
          pointerId: 1,
          button: 0,
          preventDefault: () => {},
          stopPropagation: () => {},
          currentTarget: target,
        } as unknown as React.PointerEvent<HTMLDivElement>,
        "id",
        100,
      );
      result.current.columnResizing.handleResizePointerMove({
        clientX: 150,
        pointerId: 1,
      } as unknown as React.PointerEvent<HTMLDivElement>);
      result.current.columnResizing.handleResizePointerUp({
        pointerId: 1,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });

    // The commit is reported to the parent; the rendered value follows the prop.
    expect(latest?.get("id")).toBe(150);
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(100);

    rerender({ widths: new Map([["id", 150]]) });
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(150);
  });

  test("defaultColumnWidths survive the mount reconcile", () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        defaultColumnWidths: new Map([["id", 120]]),
      }),
    );

    // The declared width (60) must not snap the restored default back.
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(120);
  });

  test("detaches fallback window listeners when unmounted mid-drag", () => {
    const { result, unmount } = renderHook(() => useDataTable({ data: testUsers, columns }));

    // A plain object cannot capture the pointer -> the window fallback attaches.
    act(() => {
      result.current.columnResizing.handleResizePointerDown(
        {
          clientX: 100,
          pointerId: 1,
          button: 0,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as unknown as React.PointerEvent<HTMLDivElement>,
        "id",
        60,
      );
    });

    const removed: string[] = [];
    const originalRemove = window.removeEventListener.bind(window);
    const spy = spyOn(window, "removeEventListener").mockImplementation(((
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ) => {
      removed.push(type);
      originalRemove(type, listener, options);
    }) as typeof window.removeEventListener);
    try {
      unmount();
    } finally {
      spy.mockRestore();
    }

    expect(removed).toContain("pointermove");
    expect(removed).toContain("pointerup");
    expect(removed).toContain("pointercancel");
  });

  test("pointer cancel reverts the preview without committing", () => {
    const { result } = renderHook(() => useDataTable({ data: testUsers, columns }));

    const target = {
      setPointerCapture: () => {},
      releasePointerCapture: () => {},
      hasPointerCapture: () => true,
    };

    act(() => {
      result.current.columnResizing.handleResizePointerDown(
        {
          clientX: 100,
          pointerId: 1,
          button: 0,
          preventDefault: () => {},
          stopPropagation: () => {},
          currentTarget: target,
        } as unknown as React.PointerEvent<HTMLDivElement>,
        "id",
        60,
      );
      result.current.columnResizing.handleResizePointerMove({
        clientX: 300,
        pointerId: 1,
        currentTarget: target,
      } as unknown as React.PointerEvent<HTMLDivElement>);
      result.current.columnResizing.handleResizePointerCancel({
        pointerId: 1,
        currentTarget: target,
      } as unknown as React.PointerEvent<HTMLDivElement>);
    });

    // Cancel restores the pre-drag width and commits nothing.
    expect(result.current.columnResizing.columnWidths.get("id")).toBe(60);
    expect(result.current.columnResizing.resizingColumnId).toBeNull();
  });

  test("honors a changed declared column width", () => {
    const { result, rerender } = renderHook(
      ({ cols }) => useDataTable({ data: testUsers, columns: cols }),
      { initialProps: { cols: columns } },
    );

    expect(result.current.columnResizing.columnWidths.get("id")).toBe(60);

    const updated = columns.map((col) => (col.id === "id" ? { ...col, width: 120 } : col));
    act(() => {
      rerender({ cols: updated });
    });

    expect(result.current.columnResizing.columnWidths.get("id")).toBe(120);
  });

  test("releases the lowercase text index when the filter query clears", async () => {
    interface FilterRow extends Record<string, unknown> {
      id: number;
      name: string;
    }
    const filterRows: FilterRow[] = [
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ];
    const filterColumns: ColumnDef<FilterRow>[] = [
      { id: "name", header: "Name", accessorKey: "name" },
    ];
    const columnsRef: RefObject<ColumnDef<FilterRow>[]> = { current: filterColumns };
    const hiddenColumns = new Set<string>();
    const getCellValue = mock((row: FilterRow) => row.name);

    const { result } = renderHook(() =>
      useTableFiltering({
        data: filterRows,
        columnsRef,
        columnsSignature: "name",
        hiddenColumns,
        getCellValue,
        enableFiltering: true,
        filterDebounceMs: 0,
        filterText: undefined,
        onFilterChange: undefined,
      }),
    );

    act(() => {
      result.current.setFilterText("ali");
    });
    await waitFor(() => expect(getCellValue).toHaveBeenCalledTimes(2));

    act(() => {
      result.current.setFilterText("");
    });
    await waitFor(() => expect(result.current.debouncedFilter).toBe(""));

    act(() => {
      result.current.setFilterText("bob");
    });
    await waitFor(() => expect(result.current.filteredData).toHaveLength(1));
    expect(getCellValue).toHaveBeenCalledTimes(4);
  });

  test("skips the filter pipeline when enableFiltering is false", async () => {
    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        enableFiltering: false,
        filterDebounceMs: 10,
      }),
    );

    act(() => {
      result.current.filtering.setFilterText("Design");
    });
    await waitFor(() => expect(result.current.totalRows).toBe(testUsers.length), {
      timeout: 2000,
    });
  });
});

describe("useDataTable controlled slices", () => {
  test("emits callbacks without mutating controlled values", () => {
    const onSortChange = mock();
    const onFilterChange = mock();
    const onPageChange = mock();

    const { result } = renderHook(() =>
      useDataTable({
        data: testUsers,
        columns,
        sortDescriptors: [{ columnId: "age", direction: "desc" }],
        onSortChange,
        filterText: "Designer",
        onFilterChange,
        page: 1,
        onPageChange,
        pageSize: 2,
        enableFiltering: true,
        filterDebounceMs: 0,
      }),
    );

    act(() => {
      result.current.sorting.handleSortClick("name", false);
    });
    expect(onSortChange).toHaveBeenCalledWith([{ columnId: "name", direction: "asc" }]);
    expect(result.current.sorting.sortDescriptors).toEqual([
      { columnId: "age", direction: "desc" },
    ]);

    act(() => {
      result.current.filtering.setFilterText("Alice");
    });
    expect(onFilterChange).toHaveBeenCalledWith("Alice");

    act(() => {
      result.current.pagination.setCurrentPage(2);
    });
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(result.current.pagination.currentPage).toBe(1);
  });

  test("sorts NaN/Invalid Date consistently with multi-column tie-breaker and scopes select-all to current page", () => {
    interface MixedRow extends Record<string, unknown> {
      id: number;
      score: number;
      joined: Date;
    }
    const mixedRows: MixedRow[] = [
      { id: 1, score: Number.NaN, joined: new Date("2025-01-01") },
      { id: 2, score: 10, joined: new Date("invalid") },
      { id: 3, score: 10, joined: new Date("2024-01-01") },
      { id: 4, score: 5, joined: new Date("2026-01-01") },
    ];
    const mixedCols: ColumnDef<MixedRow>[] = [
      { id: "id", header: "ID", accessorKey: "id" },
      { id: "score", header: "Score", accessorKey: "score", enableSorting: true },
      { id: "joined", header: "Joined", accessorKey: "joined", enableSorting: true },
    ];

    const { result } = renderHook(() =>
      useDataTable({
        data: mixedRows,
        columns: mixedCols,
        pageSize: 2,
        enableSorting: true,
        selectionMode: "multiple",
        getRowId: (row) => String(row.id),
        defaultSortDescriptors: [
          { columnId: "score", direction: "asc" },
          { columnId: "joined", direction: "asc" },
        ],
      }),
    );

    // 5 first, then tie on 10 resolved by joined date (2024 before Invalid Date), NaN last.
    expect(result.current.rows.map((r) => r.id)).toEqual([4, 3]);
    act(() => {
      result.current.pagination.setCurrentPage(2);
    });
    expect(result.current.rows.map((r) => r.id)).toEqual([2, 1]);

    // Select row on page 2, go back to page 1, select-all -> page 2 selection stays intact.
    act(() => {
      result.current.selection.handleSelectRow("1");
      result.current.pagination.setCurrentPage(1);
    });
    act(() => {
      result.current.selection.handleSelectAll({
        target: { checked: true },
      } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.selection.selectedKeys.has("4")).toBe(true);
    expect(result.current.selection.selectedKeys.has("3")).toBe(true);
    expect(result.current.selection.selectedKeys.has("1")).toBe(true);
  });
});
