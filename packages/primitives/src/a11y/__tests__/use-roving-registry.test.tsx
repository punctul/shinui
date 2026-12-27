import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { useRovingRegistry } from "..";

function mountButtons(count: number): HTMLButtonElement[] {
  const parent = document.createElement("div");
  document.body.appendChild(parent);
  const buttons: HTMLButtonElement[] = [];
  for (let i = 0; i < count; i++) {
    const button = document.createElement("button");
    parent.appendChild(button);
    buttons.push(button);
  }
  return buttons;
}

function pair(): [HTMLButtonElement, HTMLButtonElement] {
  const [a, b] = mountButtons(2) as [HTMLButtonElement, HTMLButtonElement];
  return [a, b];
}

function keydown(key: string): KeyboardEvent {
  return { key, preventDefault: () => {} } as unknown as KeyboardEvent;
}

describe("useRovingRegistry", () => {
  test("keeps items in DOM order regardless of registration order", () => {
    const [a, b, c] = mountButtons(3) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    const { result } = renderHook(() => useRovingRegistry());

    act(() => {
      result.current.registerItem("c", c);
      result.current.registerItem("a", a);
      result.current.registerItem("b", b);
    });

    expect(result.current.getItemIndex("a")).toBe(0);
    expect(result.current.getItemIndex("b")).toBe(1);
    expect(result.current.getItemIndex("c")).toBe(2);
    expect(result.current.itemCount).toBe(3);
  });

  test("grid orientation forwards columns to roving focus", () => {
    const buttons = mountButtons(6);
    const { result } = renderHook(() =>
      useRovingRegistry("grid", true, {
        columns: 3,
      }),
    );

    act(() => {
      buttons.forEach((button, index) => {
        result.current.registerItem(`item-${index}`, button);
      });
    });
    act(() => {
      buttons.forEach((button, index) => {
        result.current.getItemProps(`item-${index}`)?.ref(button);
      });
    });

    act(() => {
      result.current.getItemProps("item-0")?.onKeyDown(keydown("ArrowDown"));
    });
    expect(result.current.focusedIndex).toBe(3);
    expect(document.activeElement).toBe(buttons[3]!);

    act(() => {
      result.current.getItemProps("item-3")?.onKeyDown(keydown("End"));
    });
    expect(result.current.focusedIndex).toBe(5);
  });

  test("re-orders after late mounting and unregistration", () => {
    const [a, b] = pair();
    const { result } = renderHook(() => useRovingRegistry());

    act(() => {
      result.current.registerItem("a", a);
      result.current.registerItem("b", b);
    });
    act(() => {
      result.current.unregisterItem("a");
    });

    expect(result.current.getItemIndex("a")).toBe(-1);
    expect(result.current.getItemIndex("b")).toBe(0);
    expect(result.current.itemCount).toBe(1);
    expect(result.current.getItemProps("a")).toBeUndefined();
  });

  test("getItemProps exposes roving tabindex and keyboard navigation", () => {
    const [a, b] = pair();
    const { result } = renderHook(() => useRovingRegistry());

    act(() => {
      result.current.registerItem("a", a);
      result.current.registerItem("b", b);
    });
    // Mirror real consumers: the roving ref callback must be attached to the node.
    act(() => {
      result.current.getItemProps("a")?.ref(a);
      result.current.getItemProps("b")?.ref(b);
    });

    expect(result.current.getItemProps("a")?.tabIndex).toBe(0);
    expect(result.current.getItemProps("b")?.tabIndex).toBe(-1);

    act(() => {
      result.current.getItemProps("a")?.onKeyDown(keydown("ArrowDown"));
    });
    expect(result.current.focusedIndex).toBe(1);
    expect(document.activeElement).toBe(b);

    act(() => {
      result.current.getItemProps("b")?.onKeyDown(keydown("End"));
    });
    expect(result.current.focusedIndex).toBe(1);

    act(() => {
      result.current.getItemProps("b")?.onKeyDown(keydown("ArrowDown"));
    });
    expect(result.current.focusedIndex).toBe(0);
    expect(document.activeElement).toBe(a);
  });

  test("focusItem moves state and DOM focus by id", () => {
    const [a, b] = pair();
    const { result } = renderHook(() => useRovingRegistry());

    act(() => {
      result.current.registerItem("a", a);
      result.current.registerItem("b", b);
    });
    act(() => {
      result.current.getItemProps("a")?.ref(a);
      result.current.getItemProps("b")?.ref(b);
    });
    act(() => {
      result.current.focusItem("b");
    });

    expect(result.current.focusedIndex).toBe(1);
    expect(document.activeElement).toBe(b);
  });

  test("cycles matching items when the same typeahead character is pressed repeatedly", () => {
    const [a, b, c] = mountButtons(3) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    a.textContent = "Alpha";
    b.textContent = "Apricot";
    c.textContent = "Banana";
    const { result } = renderHook(() => useRovingRegistry("vertical", true, { typeahead: true }));

    act(() => {
      result.current.registerItem("a", a, "Alpha");
      result.current.registerItem("b", b, "Apricot");
      result.current.registerItem("c", c, "Banana");
    });
    act(() => {
      result.current.getItemProps("a")?.ref(a);
      result.current.getItemProps("b")?.ref(b);
      result.current.getItemProps("c")?.ref(c);
    });

    act(() => {
      result.current.getItemProps("a")?.onKeyDown(keydown("a"));
    });
    expect(result.current.focusedIndex).toBe(1);
    act(() => {
      result.current.getItemProps("b")?.onKeyDown(keydown("a"));
    });
    expect(result.current.focusedIndex).toBe(0);
  });

  test("recovers typeahead after a non-matching character", () => {
    const [a, b, c] = mountButtons(3) as [HTMLButtonElement, HTMLButtonElement, HTMLButtonElement];
    a.textContent = "Cherry";
    b.textContent = "Beta";
    c.textContent = "Berry";
    const { result } = renderHook(() => useRovingRegistry("vertical", true, { typeahead: true }));

    act(() => {
      result.current.registerItem("cherry", a, "Cherry");
      result.current.registerItem("beta", b, "Beta");
      result.current.registerItem("berry", c, "Berry");
    });
    act(() => {
      result.current.getItemProps("cherry")?.ref(a);
      result.current.getItemProps("beta")?.ref(b);
      result.current.getItemProps("berry")?.ref(c);
    });

    act(() => {
      result.current.getItemProps("cherry")?.onKeyDown(keydown("x"));
    });
    act(() => {
      result.current.getItemProps("cherry")?.onKeyDown(keydown("a"));
    });
    expect(result.current.focusedIndex).toBe(0);

    act(() => {
      result.current.getItemProps("cherry")?.onKeyDown(keydown("b"));
    });
    expect(result.current.focusedIndex).toBe(1);
    expect(document.activeElement).toBe(b);
  });
});
