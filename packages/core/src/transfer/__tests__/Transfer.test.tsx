import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { Transfer } from "../Transfer";
import type { TransferItem } from "../types";

const DATA: readonly TransferItem[] = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
  { value: "d", label: "Delta", disabled: true },
];

function getLists(container: HTMLElement) {
  const lists = container.querySelectorAll<HTMLElement>(".shin-transfer-list");
  const left = lists[0];
  const right = lists[1];
  if (!left || !right) throw new Error("Transfer panels not rendered");
  return { left, right };
}

function ControlledTransfer({
  initialValue = ["c"],
  onChange,
}: {
  initialValue?: string[];
  onChange?: (value: string[]) => void;
}) {
  const [value, setValue] = useState<string[]>(initialValue);
  return (
    <Transfer
      data={DATA}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

describe("Transfer (Client Dual-Panel Primitive)", () => {
  it("localizes empty-state copy", () => {
    render(<Transfer data={[]} emptyLeftLabel="Không có mục" emptyRightLabel="Chưa chọn mục" />);

    expect(screen.getByText("Không có mục")).toBeDefined();
    expect(screen.getByText("Chưa chọn mục")).toBeDefined();
  });

  it("splits items by value, renders counts, and disables empty actions", () => {
    const { container } = render(
      <Transfer data={DATA} defaultValue={["c"]} ariaLabel="Permissions" />,
    );

    const root = screen.getByRole("group", { name: "Permissions" });
    expect(root.className).toContain("shin-transfer");

    const { left, right } = getLists(container);
    expect(within(left).getByText("Alpha")).toBeDefined();
    expect(within(left).getByText("Beta")).toBeDefined();
    expect(within(left).queryByText("Gamma")).toBeNull();
    expect(within(right).getByText("Gamma")).toBeDefined();
    const counts = container.querySelectorAll(".shin-transfer-count");
    expect(counts[0]?.textContent).toBe("3");
    expect(counts[1]?.textContent).toBe("1");

    const disabledItem = within(left).getByRole("checkbox", {
      name: "Delta",
    }) as HTMLInputElement;
    expect(disabledItem.disabled).toBe(true);

    expect(
      (screen.getByRole("button", { name: "Move selected right" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Move selected left" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("moves checked items right and reports a new array in data order", () => {
    let received: string[] | undefined;
    const { container } = render(
      <ControlledTransfer
        onChange={(next) => {
          received = next;
        }}
      />,
    );

    const before = getLists(container);
    fireEvent.click(within(before.left).getByRole("checkbox", { name: "Alpha" }));
    fireEvent.click(screen.getByRole("button", { name: "Move selected right" }));

    expect(received).toEqual(["a", "c"]);

    const after = getLists(container);
    expect(within(after.right).getByText("Alpha")).toBeDefined();
    expect(within(after.left).queryByText("Alpha")).toBeNull();
    expect(
      (screen.getByRole("button", { name: "Move selected right" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("moves checked items back to the left panel", () => {
    let received: string[] | undefined;
    const { container } = render(
      <ControlledTransfer
        initialValue={["a", "c"]}
        onChange={(next) => {
          received = next;
        }}
      />,
    );

    const before = getLists(container);
    fireEvent.click(within(before.right).getByRole("checkbox", { name: "Alpha" }));
    fireEvent.click(screen.getByRole("button", { name: "Move selected left" }));

    expect(received).toEqual(["c"]);

    const after = getLists(container);
    expect(within(after.right).queryByText("Alpha")).toBeNull();
    expect(within(after.left).getByText("Alpha")).toBeDefined();
  });

  it("disables every control when the component is disabled", () => {
    render(<Transfer data={DATA} defaultValue={["c"]} disabled />);

    for (const checkbox of screen.getAllByRole("checkbox")) {
      expect((checkbox as HTMLInputElement).disabled).toBe(true);
    }
    expect(
      (screen.getByRole("button", { name: "Move selected right" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Move selected left" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("supports localized move button labels", () => {
    render(
      <Transfer data={DATA} moveRightLabel="Chuyển sang phải" moveLeftLabel="Chuyển sang trái" />,
    );

    expect(screen.getByRole("button", { name: "Chuyển sang phải" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Chuyển sang trái" })).toBeDefined();
  });

  it("preserves stale ids that are not present in data", () => {
    let received: string[] | undefined;
    const { container } = render(
      <Transfer
        data={DATA}
        defaultValue={["stale"]}
        onValueChange={(next) => {
          received = next;
        }}
      />,
    );

    const { left } = getLists(container);
    fireEvent.click(within(left).getByRole("checkbox", { name: "Alpha" }));
    fireEvent.click(screen.getByRole("button", { name: "Move selected right" }));

    expect(received).toEqual(["a", "stale"]);
  });

  it("honors a controlled value without mutating it", () => {
    const value: readonly string[] = ["b"];
    const { container } = render(<Transfer data={DATA} value={value} />);

    const { left, right } = getLists(container);
    expect(within(left).queryByText("Beta")).toBeNull();
    expect(within(right).getByText("Beta")).toBeDefined();
    expect(value).toEqual(["b"]);
  });
});
