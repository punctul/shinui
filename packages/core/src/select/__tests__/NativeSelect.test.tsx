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
});
