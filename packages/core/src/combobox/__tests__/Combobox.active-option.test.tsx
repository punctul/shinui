import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxProps,
  ComboboxTrigger,
} from "../index";

const CITIES = ["Hanoi", "Hue", "Saigon"];

function Cities({
  cities = CITIES,
  disabledCity,
  ...props
}: ComboboxProps & { cities?: string[]; disabledCity?: string }) {
  return (
    <Combobox {...props}>
      <ComboboxTrigger aria-label="City" />
      <ComboboxContent>
        <ComboboxInput placeholder="Search" />
        <ComboboxList>
          <ComboboxEmpty>No cities.</ComboboxEmpty>
          {cities.map((city) => (
            <ComboboxItem key={city} value={city} disabled={city === disabledCity}>
              {city}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

const activeText = () => document.querySelector('[role="option"][data-active="true"]')?.textContent;

describe("Combobox initial active option", () => {
  it("starts on the selected option and returns to it on reopen", () => {
    render(<Cities defaultValue="Hue" />);
    const trigger = screen.getByRole("combobox");

    fireEvent.click(trigger);
    expect(activeText()).toBe("Hue");

    fireEvent.click(screen.getByRole("option", { name: "Saigon" }));
    fireEvent.click(trigger);
    expect(activeText()).toBe("Saigon");
  });

  it("starts on the first selected option in multiple mode", () => {
    render(<Cities multiple defaultOpen defaultValue={["Saigon", "Hue"]} />);
    expect(activeText()).toBe("Hue");
  });

  it("falls back to the first enabled option when the selection is disabled", () => {
    render(<Cities defaultOpen defaultValue="Hue" disabledCity="Hue" />);
    expect(activeText()).toBe("Hanoi");
  });

  it("waits for async options before choosing", () => {
    const { rerender } = render(<Cities defaultOpen defaultValue="Hue" loading />);
    expect(activeText()).toBeUndefined();
    rerender(<Cities defaultOpen defaultValue="Hue" />);
    expect(activeText()).toBe("Hue");
  });

  it("opens on the last option with ArrowUp and on the selected one with ArrowDown", () => {
    const { unmount } = render(<Cities defaultValue="Hue" />);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowUp" });
    expect(activeText()).toBe("Saigon");
    unmount();

    render(<Cities defaultValue="Hue" />);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    expect(activeText()).toBe("Hue");
  });

  it("moves to the first match when a query is typed", () => {
    render(<Cities defaultOpen defaultValue="Saigon" />);
    fireEvent.change(screen.getByPlaceholderText("Search"), { target: { value: "h" } });
    expect(activeText()).toBe("Hanoi");
  });

  it("opens on the last match with ArrowUp when resetSearchOnClose is false", () => {
    render(<Cities resetSearchOnClose={false} />);
    const trigger = screen.getByRole("combobox");
    fireEvent.click(trigger);
    fireEvent.change(screen.getByPlaceholderText("Search"), { target: { value: "h" } });
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(activeText()).toBe("Hue");
  });
});

describe("Combobox empty state", () => {
  it("announces no results outside a listbox role and restores the role with results", () => {
    render(<Cities defaultOpen />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("listbox")).toBeDefined();

    const input = screen.getByPlaceholderText("Search");
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toBe("No cities.");
    expect(screen.queryByRole("listbox")).toBeNull();

    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByRole("listbox")).toBeDefined();
  });
});
