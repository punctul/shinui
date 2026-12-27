import { describe, expect, it, mock } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useCombobox } from "../use-combobox";

describe("useCombobox hook", () => {
  it("manages query and input props correctly", () => {
    const { result } = renderHook(() => useCombobox());

    expect(result.current.input.query).toBe("");
    expect(result.current.input.inputProps.role).toBe("combobox");
    expect(result.current.input.inputProps["aria-expanded"]).toBe(false);

    act(() => {
      result.current.input.setQuery("test query");
    });

    expect(result.current.input.query).toBe("test query");
    expect(result.current.input.inputProps.value).toBe("test query");
  });

  it("handles single selection toggle and clear", () => {
    const onValueChange = mock();
    const { result } = renderHook(() =>
      useCombobox({
        onValueChange,
      }),
    );

    act(() => {
      result.current.registerItem("item-1", "First Item");
      result.current.registerItem("item-2", "Second Item");
    });

    expect(result.current.selection.isSelected("item-1")).toBe(false);

    act(() => {
      result.current.selection.toggleValue("item-1");
    });

    expect(result.current.selection.value).toBe("item-1");
    expect(result.current.selection.isSelected("item-1")).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith("item-1");

    act(() => {
      result.current.selection.clearValue();
    });

    expect(result.current.selection.value).toBeUndefined();
  });

  it("handles multi-selection correctly", () => {
    const { result } = renderHook(() =>
      useCombobox({
        multiple: true,
        defaultValue: ["item-1"],
      }),
    );

    expect(result.current.selection.isSelected("item-1")).toBe(true);
    expect(result.current.selection.isSelected("item-2")).toBe(false);

    act(() => {
      result.current.selection.toggleValue("item-2");
    });

    expect(result.current.selection.value).toEqual(["item-1", "item-2"]);
    expect(result.current.selection.isSelected("item-2")).toBe(true);

    act(() => {
      result.current.selection.toggleValue("item-1");
    });

    expect(result.current.selection.value).toEqual(["item-2"]);
  });

  it("filters items according to query", () => {
    const { result } = renderHook(() => useCombobox());

    act(() => {
      result.current.registerItem("apple", "Apple");
      result.current.registerItem("banana", "Banana");
      result.current.registerItem("apricot", "Apricot");
    });

    expect(result.current.filteredValues).toEqual(["apple", "banana", "apricot"]);

    act(() => {
      result.current.input.setQuery("ap");
    });

    expect(result.current.filteredValues).toEqual(["apple", "apricot"]);
  });

  it("keeps the label of an unmounted selected item and prunes unselected labels", () => {
    const { result } = renderHook(() => useCombobox());

    let unregisterSelected: () => void = () => {};
    let unregisterOther: () => void = () => {};
    act(() => {
      unregisterSelected = result.current.registerItem("react", "React");
      unregisterOther = result.current.registerItem("vue", "Vue");
      result.current.selection.toggleValue("react");
    });

    act(() => {
      unregisterSelected();
      unregisterOther();
    });

    expect(result.current.getItemLabel("react")).toBe("React");
    expect(result.current.getItemLabel("vue")).toBe("vue");
  });

  it("keeps the label of a selected item in multiple mode after unmount", () => {
    const { result } = renderHook(() => useCombobox({ multiple: true, defaultValue: ["react"] }));

    let unregister: () => void = () => {};
    act(() => {
      unregister = result.current.registerItem("react", "React");
    });

    act(() => {
      unregister();
    });

    expect(result.current.getItemLabel("react")).toBe("React");
  });
});
