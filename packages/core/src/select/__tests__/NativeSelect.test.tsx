import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { NativeSelect } from "../NativeSelect";

describe("NativeSelect (RSC Form Dropdown Primitive)", () => {
  it("renders with options, placeholder, and label", () => {
    render(
      <NativeSelect label="Country" placeholder="Choose a country..." defaultValue="vn">
        <option value="vn">Vietnam</option>
        <option value="us">United States</option>
      </NativeSelect>,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select).toBeDefined();
    expect(select.value).toBe("vn");
    expect(screen.getByText("Country")).toBeDefined();
    expect(screen.getByText("Vietnam")).toBeDefined();
  });

  it("keeps the placeholder selected when defaultValue is explicitly undefined", () => {
    render(
      <NativeSelect placeholder="Choose a country..." defaultValue={undefined}>
        <option value="vn">Vietnam</option>
        <option value="us">United States</option>
      </NativeSelect>,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.value).toBe("");
    expect(select.querySelector('option[value=""]')?.textContent).toBe("Choose a country...");
  });

  it("renders error message and sets aria-invalid", () => {
    const { container } = render(
      <NativeSelect error="Selection required" label="Options">
        <option value="1">One</option>
      </NativeSelect>,
    );

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Selection required");
    expect(container.querySelector(".shin-select-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("wires description and lets error win", () => {
    const { rerender } = render(
      <NativeSelect label="Country" description="Canonical hint">
        <option value="vn">Vietnam</option>
      </NativeSelect>,
    );
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(screen.getByText("Canonical hint")).toBeDefined();
    expect(select.getAttribute("aria-describedby")).toContain(
      screen.getByText("Canonical hint").id,
    );
    expect(select.hasAttribute("description")).toBe(false);

    rerender(
      <NativeSelect label="Country" description="Canonical hint" error="Required">
        <option value="vn">Vietnam</option>
      </NativeSelect>,
    );
    expect(screen.queryByText("Canonical hint")).toBeNull();
    expect(screen.getByRole("alert").textContent).toBe("Required");
  });
});
