import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useSelection } from "..";

describe("useSelection", () => {
  test("toggles ids in multiple mode", () => {
    const onChange = mock();
    const { result } = renderHook(() =>
      useSelection<string>({ mode: "multiple", onSelectionChange: onChange }),
    );

    act(() => result.current.toggle("a"));
    expect([...result.current.selected]).toEqual(["a"]);
    act(() => result.current.toggle("b"));
    expect([...result.current.selected].toSorted()).toEqual(["a", "b"]);
    act(() => result.current.toggle("a"));
    expect([...result.current.selected]).toEqual(["b"]);
    expect(onChange).toHaveBeenLastCalledWith(new Set(["b"]));
  });

  test("single mode replaces the previous selection and ignores multi-select bulk actions", () => {
    const onChange = mock();
    const items = ["a", "b", "c"];
    const { result } = renderHook(() =>
      useSelection<string>({ mode: "single", items, onSelectionChange: onChange }),
    );
    act(() => result.current.toggle("a"));
    act(() => result.current.toggle("b"));
    expect([...result.current.selected]).toEqual(["b"]);

    const callsAfterToggle = onChange.mock.calls.length;
    act(() => result.current.selectAll());
    act(() => result.current.toggleAll(true));
    expect([...result.current.selected]).toEqual(["b"]);
    expect(onChange.mock.calls.length).toBe(callsAfterToggle);

    act(() => result.current.selectRange("a", "c"));
    expect([...result.current.selected]).toEqual(["c"]);
  });

  test("selectAll, toggleAll, and range selection respect items and avoid no-op emissions", () => {
    const onChange = mock();
    const items = ["a", "b", "c", "d"];
    const { result } = renderHook(() =>
      useSelection<string>({ items, onSelectionChange: onChange }),
    );

    act(() => result.current.select("external"));
    act(() => result.current.toggleAll(true));
    expect(result.current.isAllSelected).toBe(true);
    expect(result.current.isSomeSelected).toBe(false);

    const callsWhenAllSelected = onChange.mock.calls.length;
    act(() => result.current.selectAll());
    act(() => result.current.toggleAll(true));
    expect(onChange.mock.calls.length).toBe(callsWhenAllSelected);

    act(() => result.current.toggleAll(false));
    expect([...result.current.selected]).toEqual(["external"]);

    act(() => result.current.selectRange("b", "c"));
    expect(result.current.isSelected("b")).toBe(true);
    expect(result.current.isSelected("c")).toBe(true);
    expect(result.current.isSomeSelected).toBe(true);

    act(() => result.current.clear());
    expect(result.current.selected.size).toBe(0);
  });

  test("supports controlled mode", () => {
    const onChange = mock();
    const { result } = renderHook(() =>
      useSelection<string>({
        selected: new Set(["a"]),
        onSelectionChange: onChange,
        items: ["a", "b"],
      }),
    );

    act(() => result.current.toggle("b"));
    expect(onChange).toHaveBeenCalledWith(new Set(["a", "b"]));
    expect([...result.current.selected]).toEqual(["a"]);
  });

  test("keeps controlled selection empty when selected becomes undefined", () => {
    const onChange = mock();
    const items = ["a", "b"];
    const { result, rerender } = renderHook(
      ({
        selected,
        items: hookItems,
      }: {
        selected: ReadonlySet<string> | undefined;
        items?: readonly string[] | undefined;
      }) =>
        useSelection<string>({
          selected,
          onSelectionChange: onChange,
          items: hookItems,
        }),
      {
        initialProps: {
          selected: new Set(["a"]) as ReadonlySet<string> | undefined,
          items: items as readonly string[] | undefined,
        },
      },
    );

    rerender({ selected: undefined, items });

    expect(result.current.selected.size).toBe(0);
    expect(result.current.isAllSelected).toBe(false);
    act(() => result.current.toggle("b"));
    expect(onChange).toHaveBeenCalledWith(new Set(["b"]));
    expect(result.current.selected.size).toBe(0);

    const withoutItems = renderHook(
      ({ selected }: { selected: ReadonlySet<string> | undefined }) =>
        useSelection<string>({ selected, onSelectionChange: onChange }),
      { initialProps: { selected: new Set(["a"]) as ReadonlySet<string> | undefined } },
    );
    withoutItems.rerender({ selected: undefined });
    expect(withoutItems.result.current.selected.size).toBe(0);
    act(() => withoutItems.result.current.toggle("c"));
    expect(onChange).toHaveBeenLastCalledWith(new Set(["c"]));
  });

  test("selectRange selects target when anchor is missing from items", () => {
    const { result } = renderHook(() => useSelection<string>({ items: ["b", "c", "d"] }));

    act(() => result.current.selectRange("removed-anchor", "c"));
    expect([...result.current.selected]).toEqual(["c"]);
  });
});
