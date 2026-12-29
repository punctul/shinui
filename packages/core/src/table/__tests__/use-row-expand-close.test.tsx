import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useCallback, useState } from "react";
import { useRowExpandClose } from "../hooks/use-row-expand-close";

describe("useRowExpandClose", () => {
  test("keeps handleToggleExpand stable across expansion toggles", () => {
    const { result } = renderHook(() => {
      const [expanded, setExpanded] = useState<Set<string | number>>(new Set());
      const isExpanded = useCallback((rowId: string | number) => expanded.has(rowId), [expanded]);
      const toggleRowExpanded = useCallback((rowId: string | number) => {
        setExpanded((prev) => {
          const next = new Set(prev);
          if (next.has(rowId)) {
            next.delete(rowId);
          } else {
            next.add(rowId);
          }
          return next;
        });
      }, []);
      return useRowExpandClose(isExpanded, toggleRowExpanded, 10);
    });

    const initialHandler = result.current.handleToggleExpand;

    act(() => {
      result.current.handleToggleExpand("row-1");
    });
    expect(result.current.handleToggleExpand).toBe(initialHandler);

    act(() => {
      result.current.handleToggleExpand("row-1");
    });
    expect(result.current.handleToggleExpand).toBe(initialHandler);
    expect(result.current.closingRowIds.has("row-1")).toBe(true);
  });
});
