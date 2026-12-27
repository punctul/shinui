import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useRovingFocus } from "..";

describe("useRovingFocus", () => {
  test("initializes with defaultFocusedIndex", () => {
    const { result } = renderHook(() => useRovingFocus({ itemCount: 5, defaultFocusedIndex: 2 }));

    expect(result.current.focusedIndex).toBe(2);
    expect(result.current.getItemProps(2).tabIndex).toBe(0);
    expect(result.current.getItemProps(0).tabIndex).toBe(-1);
    expect(result.current.getItemProps(1).tabIndex).toBe(-1);
  });

  test("handles looping forward and backward", () => {
    const { result } = renderHook(() => useRovingFocus({ itemCount: 3, loop: true }));

    expect(result.current.focusedIndex).toBe(0);

    // Loop backwards from 0 -> 2
    act(() => {
      result.current.setFocusedIndex(-1);
    });
    expect(result.current.focusedIndex).toBe(2);

    // Loop forward from 2 -> 0
    act(() => {
      result.current.setFocusedIndex(3);
    });
    expect(result.current.focusedIndex).toBe(0);
  });

  test("clamps without loop", () => {
    const { result } = renderHook(() => useRovingFocus({ itemCount: 3, loop: false }));

    act(() => {
      result.current.setFocusedIndex(10);
    });
    expect(result.current.focusedIndex).toBe(2);

    act(() => {
      result.current.setFocusedIndex(-5);
    });
    expect(result.current.focusedIndex).toBe(0);
  });

  test("navigates on arrow keys", () => {
    const onFocusedIndexChange = mock();
    const { result } = renderHook(() =>
      useRovingFocus({
        itemCount: 4,
        orientation: "vertical",
        onFocusedIndexChange,
      }),
    );

    const itemProps = result.current.getItemProps(0);

    // ArrowDown moves to 1
    act(() => {
      itemProps.onKeyDown({
        key: "ArrowDown",
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });
    expect(result.current.focusedIndex).toBe(1);
    expect(onFocusedIndexChange).toHaveBeenCalledWith(1);

    // End moves to last item (3)
    act(() => {
      result.current.getItemProps(1).onKeyDown({
        key: "End",
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });
    expect(result.current.focusedIndex).toBe(3);

    // Home moves to first item (0)
    act(() => {
      result.current.getItemProps(3).onKeyDown({
        key: "Home",
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });
    expect(result.current.focusedIndex).toBe(0);
  });

  test("clamps the focused index when the item count shrinks", () => {
    const { result, rerender } = renderHook(
      ({ count }: { count: number }) => useRovingFocus({ itemCount: count }),
      { initialProps: { count: 5 } },
    );

    act(() => {
      result.current.setFocusedIndex(4);
    });
    expect(result.current.focusedIndex).toBe(4);
    expect(result.current.getItemProps(4).tabIndex).toBe(0);

    rerender({ count: 2 });

    // Without clamping, no item would receive tabIndex=0 and the list would be
    // unreachable by Tab.
    expect(result.current.focusedIndex).toBe(1);
    expect(result.current.getItemProps(1).tabIndex).toBe(0);
  });

  test("emits onFocusedIndexChange once when DOM focus follows a keyboard move", () => {
    const onFocusedIndexChange = mock();
    const { result } = renderHook(() =>
      useRovingFocus({
        itemCount: 3,
        orientation: "vertical",
        onFocusedIndexChange,
      }),
    );

    const item0 = result.current.getItemProps(0);
    const item1 = result.current.getItemProps(1);
    const target = {
      focus: () => item1.onFocus(),
    } as unknown as HTMLElement;
    act(() => {
      item1.ref(target);
    });

    act(() => {
      item0.onKeyDown({
        key: "ArrowDown",
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });

    expect(onFocusedIndexChange.mock.calls).toEqual([[1]]);
  });

  test("notifies the parent when a shrinking list clamps the focused index", () => {
    const changes: number[] = [];
    const { result, rerender } = renderHook(
      ({ count }: { count: number }) =>
        useRovingFocus({
          itemCount: count,
          onFocusedIndexChange: (index) => changes.push(index),
        }),
      { initialProps: { count: 5 } },
    );

    act(() => {
      result.current.setFocusedIndex(4);
    });
    changes.length = 0;

    rerender({ count: 2 });

    expect(result.current.focusedIndex).toBe(1);
    expect(changes).toEqual([1]);
  });

  test("inverts horizontal arrow keys in RTL contexts", () => {
    const { result } = renderHook(() =>
      useRovingFocus({ itemCount: 3, orientation: "horizontal", loop: false }),
    );
    const rtl = document.createElement("div");
    rtl.style.direction = "rtl";
    document.body.append(rtl);

    act(() => {
      result.current.getItemProps(1).onKeyDown({
        key: "ArrowRight",
        currentTarget: rtl,
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });
    expect(result.current.focusedIndex).toBe(0);

    act(() => {
      result.current.getItemProps(0).onKeyDown({
        key: "ArrowLeft",
        currentTarget: rtl,
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });
    expect(result.current.focusedIndex).toBe(1);
    rtl.remove();
  });
});
