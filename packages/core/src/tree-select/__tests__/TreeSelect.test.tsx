import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { TreeSelect } from "../TreeSelect";
import type { TreeSelectOption } from "../types";

const DATA: readonly TreeSelectOption[] = [
  {
    value: "root",
    label: "Root",
    children: [
      {
        value: "child",
        label: "Child",
        children: [{ value: "grandchild", label: "Grandchild" }],
      },
      { value: "sibling", label: "Sibling", disabled: true },
    ],
  },
  { value: "other", label: "Other" },
];

function getOptions(): HTMLOptionElement[] {
  const select = screen.getByRole("combobox") as HTMLSelectElement;
  return [...select.options].filter((option) => option.value !== "");
}

describe("TreeSelect (RSC Native Select Composition)", () => {
  it("flattens depth-first with indented labels and native selection", () => {
    render(
      <TreeSelect
        data={DATA}
        label="Category"
        placeholder="Choose a category..."
        defaultValue="child"
      />,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.value).toBe("child");
    expect(screen.getByText("Category")).toBeDefined();
    expect(screen.getByText("Choose a category...")).toBeDefined();

    const options = getOptions();
    expect(options.map((option) => option.value)).toEqual([
      "root",
      "child",
      "grandchild",
      "sibling",
      "other",
    ]);
    expect(options.map((option) => option.textContent)).toEqual([
      "Root",
      "\u00A0\u00A0Child",
      "\u00A0\u00A0\u00A0\u00A0Grandchild",
      "\u00A0\u00A0Sibling",
      "Other",
    ]);
    expect(options[3]?.disabled).toBe(true);
  });

  it("supports a custom indent string", () => {
    render(<TreeSelect data={DATA} indent="--" />);

    const labels = getOptions().map((option) => option.textContent);
    expect(labels).toContain("--Child");
    expect(labels).toContain("----Grandchild");
  });

  it("forwards NativeSelect props and wrapper class", () => {
    const { container } = render(
      <TreeSelect data={DATA} density="compact" disabled name="category" />,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.disabled).toBe(true);
    expect(select.name).toBe("category");
    expect(container.querySelector(".shin-tree-select")).not.toBeNull();
    expect(container.querySelector(".shin-select-container")?.getAttribute("data-density")).toBe(
      "compact",
    );
  });

  it("emits native change events with the selected value", () => {
    const changes: string[] = [];
    render(
      <TreeSelect
        data={DATA}
        defaultValue="root"
        onChange={(event) => changes.push(event.target.value)}
      />,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "other" } });

    expect(select.value).toBe("other");
    expect(changes).toEqual(["other"]);
  });
});
