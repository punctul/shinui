import { describe, expect, mock, test } from "bun:test";
import { act, render } from "@testing-library/react";
import { MenuCoreProvider, MenuItemBase, useMenuRoving } from "../menu-core";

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
});
