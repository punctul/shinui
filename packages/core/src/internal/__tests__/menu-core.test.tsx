import { describe, expect, mock, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MenuCheckboxItem, MenuCoreProvider, MenuItemBase, useMenuRoving } from "../menu/menu-core";

function TestMenu({
  closeMenu = mock(),
  disabledId,
}: {
  closeMenu?: () => void;
  disabledId?: string;
}) {
  const roving = useMenuRoving(true);
  return (
    <MenuCoreProvider closeMenu={closeMenu} roving={roving}>
      <MenuItemBase onSelect={mock()} data-testid="first">
        First
      </MenuItemBase>
      <MenuItemBase disabled={disabledId === "second"} data-testid="second">
        Second
      </MenuItemBase>
    </MenuCoreProvider>
  );
}

describe("menu-core", () => {
  test("renders menu items with roving tabindex and highlight state", () => {
    const { getByTestId } = render(<TestMenu />);
    expect(getByTestId("first").getAttribute("role")).toBe("menuitem");
    expect(getByTestId("first").getAttribute("tabindex")).toBe("0");
    expect(getByTestId("first").getAttribute("data-highlighted")).toBe("true");
    expect(getByTestId("second").getAttribute("tabindex")).toBe("-1");
  });

  test("selection closes the menu by default", () => {
    const closeMenu = mock();
    const { getByTestId } = render(<TestMenu closeMenu={closeMenu} />);

    act(() => {
      getByTestId("first").click();
    });
    expect(closeMenu).toHaveBeenCalledTimes(1);
  });

  test("disabled items neither select nor close", () => {
    const closeMenu = mock();
    const { getByTestId } = render(<TestMenu closeMenu={closeMenu} disabledId="second" />);

    act(() => {
      getByTestId("second").click();
    });
    expect(closeMenu).not.toHaveBeenCalled();
  });

  test("keyboard navigation follows item order", () => {
    const { getByTestId } = render(<TestMenu />);
    const first = getByTestId("first");

    act(() => {
      first.focus();
      first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });

    expect(getByTestId("second").getAttribute("data-highlighted")).toBe("true");
    expect(getByTestId("second").getAttribute("tabindex")).toBe("0");
  });

  test("MenuCheckboxItem emits onCheckedChange for default-checked items", () => {
    const onChange = mock();
    render(<TestCheckboxMenu defaultChecked onCheckedChange={onChange} />);
    const item = screen.getByRole("menuitemcheckbox");
    expect(item.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(item);
    expect(onChange).toHaveBeenCalledWith(false);
    expect(item.getAttribute("aria-checked")).toBe("false");
  });

  test("MenuCheckboxItem handles controlled indeterminate and boolean states", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    try {
      const onChange = mock();
      const { rerender } = render(
        <TestCheckboxMenu checked="indeterminate" onCheckedChange={onChange} />,
      );
      const item = screen.getByRole("menuitemcheckbox");
      expect(item.getAttribute("aria-checked")).toBe("mixed");

      fireEvent.click(item);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(true);

      // The parent keeps it indeterminate, so a second click must still emit true.
      fireEvent.click(item);
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith(true);

      rerender(<TestCheckboxMenu checked={false} onCheckedChange={onChange} />);
      expect(item.getAttribute("aria-checked")).toBe("false");
      rerender(<TestCheckboxMenu checked="indeterminate" onCheckedChange={onChange} />);
      expect(item.getAttribute("aria-checked")).toBe("mixed");
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});

function TestCheckboxMenu(props: {
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  const roving = useMenuRoving(true);
  return (
    <MenuCoreProvider closeMenu={mock()} roving={roving}>
      <MenuCheckboxItem {...props}>Option</MenuCheckboxItem>
    </MenuCoreProvider>
  );
}
