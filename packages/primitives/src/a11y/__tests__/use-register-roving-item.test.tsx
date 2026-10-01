import { describe, expect, mock, test } from "bun:test";
import { render, renderHook } from "@testing-library/react";
import { useRef } from "react";
import { useRegisterRovingItem, useRovingRegistry } from "../use-roving-registry";

describe("useRegisterRovingItem", () => {
  test("registers on mount and unregisters on unmount", () => {
    const registerItem = mock();
    const unregisterItem = mock();

    const { unmount } = renderHook(() => {
      const nodeRef = useRef<HTMLButtonElement | null>(null);
      useRegisterRovingItem({ registerItem, unregisterItem }, "item-1", nodeRef);
      return nodeRef;
    });

    expect(registerItem).toHaveBeenCalledTimes(1);
    expect(registerItem).toHaveBeenCalledWith("item-1", null, undefined);

    unmount();
    expect(unregisterItem).toHaveBeenCalledWith("item-1");
  });

  test("disabled items stay out of the registry", () => {
    const registerItem = mock();
    const unregisterItem = mock();

    const { unmount } = renderHook(() => {
      const nodeRef = useRef<HTMLButtonElement | null>(null);
      useRegisterRovingItem({ registerItem, unregisterItem }, "item-2", nodeRef, true);
      return nodeRef;
    });

    expect(registerItem).not.toHaveBeenCalled();
    unmount();
    expect(unregisterItem).not.toHaveBeenCalled();
  });

  test("integrates with useRovingRegistry in a rendered tree", () => {
    function List() {
      const registry = useRovingRegistry();
      return (
        <div>
          <RegistryBackedItem id="first" registry={registry} />
          <RegistryBackedItem id="second" registry={registry} />
        </div>
      );
    }

    function RegistryBackedItem({
      id,
      registry,
    }: {
      id: string;
      registry: ReturnType<typeof useRovingRegistry>;
    }) {
      const nodeRef = useRef<HTMLButtonElement | null>(null);
      useRegisterRovingItem(registry, id, nodeRef);
      const props = registry.getItemProps(id);
      return (
        <button ref={nodeRef} type="button" tabIndex={props?.tabIndex ?? -1}>
          {id}
        </button>
      );
    }

    const { container } = render(<List />);
    const buttons = container.querySelectorAll("button");
    expect(buttons.length).toBe(2);
    expect(buttons[0]?.getAttribute("tabindex")).toBe("0");
    expect(buttons[1]?.getAttribute("tabindex")).toBe("-1");
  });
});
