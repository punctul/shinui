import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { VirtualListItem } from "..";

describe("VirtualListItem", () => {
  test("renders default row chrome with a separator", () => {
    const { container } = render(<VirtualListItem>Row content</VirtualListItem>);
    const item = container.querySelector(".shin-virtual-list-item");

    expect(item).toBeDefined();
    expect(item?.getAttribute("data-separator")).toBe("true");
    expect(screen.getByText("Row content")).toBeDefined();
  });

  test("renders slots and state attributes", () => {
    const { container } = render(
      <VirtualListItem
        leftSlot={<span>Leading</span>}
        rightSlot={<span>Trailing</span>}
        selected
        disabled
      >
        Row content
      </VirtualListItem>,
    );

    const item = container.querySelector(".shin-virtual-list-item");
    expect(item?.getAttribute("data-selected")).toBe("true");
    expect(item?.getAttribute("data-disabled")).toBe("true");
    expect(item?.getAttribute("aria-disabled")).toBe("true");
    expect(container.querySelector(".shin-virtual-list-item-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-virtual-list-item-slot-right")).not.toBeNull();
  });

  test("merges className and forwards native props and ref", () => {
    const ref = createRef<HTMLDivElement>();

    render(<VirtualListItem ref={ref} className="custom-row" data-testid="row" />);

    const item = screen.getByTestId("row") as HTMLDivElement;
    expect(item.className).toContain("shin-virtual-list-item");
    expect(item.className).toContain("custom-row");
    expect(ref.current).toBe(item);
  });

  test("can disable the separator and interactive state", () => {
    const { container } = render(
      <VirtualListItem separator={false} interactive={false}>
        Row content
      </VirtualListItem>,
    );

    const item = container.querySelector(".shin-virtual-list-item");
    expect(item?.hasAttribute("data-separator")).toBe(false);
    expect(item?.hasAttribute("data-interactive")).toBe(false);
  });
});
