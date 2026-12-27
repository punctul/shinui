import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { ToggleGroup, ToggleGroupItem } from "../ToggleGroup";

function renderGroup(props: Record<string, unknown> = {}) {
  return render(
    <ToggleGroup aria-label="Density" {...props}>
      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
      <ToggleGroupItem value="default">Default</ToggleGroupItem>
    </ToggleGroup>,
  );
}

describe("ToggleGroup (Segmented Toggles)", () => {
  it("toggles a single value and reports aria-pressed", () => {
    const { container } = renderGroup();
    const group = screen.getByRole("group", { name: "Density" });
    expect(group.getAttribute("data-orientation")).toBe("horizontal");

    const compact = screen.getByRole("button", { name: "Compact" });
    const fallback = screen.getByRole("button", { name: "Default" });

    expect(compact.getAttribute("aria-pressed")).toBe("false");
    expect(compact.className).toContain("shin-button");
    expect(compact.getAttribute("data-variant")).toBe("ghost");
    fireEvent.click(compact);
    expect(compact.getAttribute("aria-pressed")).toBe("true");
    expect(compact.getAttribute("data-variant")).toBe("solid");
    expect(fallback.getAttribute("aria-pressed")).toBe("false");

    // Clicking the active item clears the selection (uncontrolled).
    fireEvent.click(compact);
    expect(compact.getAttribute("aria-pressed")).toBe("false");
    void container;
  });

  it("keeps items ghost and only the selected item solid across variants", () => {
    const { rerender } = renderGroup({ variant: "outline" });
    let compact = screen.getByRole("button", { name: "Compact" });
    const fallback = screen.getByRole("button", { name: "Default" });

    expect(compact.getAttribute("data-variant")).toBe("ghost");
    expect(fallback.getAttribute("data-variant")).toBe("ghost");
    fireEvent.click(compact);
    expect(compact.getAttribute("data-variant")).toBe("solid");
    expect(fallback.getAttribute("data-variant")).toBe("ghost");

    rerender(
      <ToggleGroup aria-label="Density" variant="ghost">
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("group", { name: "Density" }).getAttribute("data-variant")).toBe(
      "ghost",
    );
    compact = screen.getByRole("button", { name: "Compact" });
    const fallbackAfterRerender = screen.getByRole("button", { name: "Default" });
    expect(compact.getAttribute("data-variant")).toBe("solid");
    expect(fallbackAfterRerender.getAttribute("data-variant")).toBe("ghost");
  });

  it("applies the intent color only to the selected item", () => {
    renderGroup({ color: "accent", defaultValue: "compact" });
    const compact = screen.getByRole("button", { name: "Compact" });
    const fallback = screen.getByRole("button", { name: "Default" });

    expect(compact.getAttribute("data-color")).toBe("accent");
    expect(fallback.getAttribute("data-color")).toBeNull();
  });

  it("supports controlled single values", () => {
    const { rerender } = renderGroup({ value: "compact" });
    expect(screen.getByRole("button", { name: "Compact" }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    rerender(
      <ToggleGroup aria-label="Density" value="default">
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("button", { name: "Compact" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(screen.getByRole("button", { name: "Default" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("reports a controlled single deselection through onValueChange", () => {
    const onValueChange = mock();
    renderGroup({ value: "compact", onValueChange });
    const compact = screen.getByRole("button", { name: "Compact" });

    fireEvent.click(compact);

    // The controlled parent decides whether to keep the selection; the group
    // must still emit the clear request instead of swallowing the click.
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(compact.getAttribute("aria-pressed")).toBe("true");
  });

  it("supports multiple independent toggles", () => {
    renderGroup({ type: "multiple" });
    const compact = screen.getByRole("button", { name: "Compact" });
    const fallback = screen.getByRole("button", { name: "Default" });

    fireEvent.click(compact);
    fireEvent.click(fallback);
    expect(compact.getAttribute("aria-pressed")).toBe("true");
    expect(fallback.getAttribute("aria-pressed")).toBe("true");
  });

  it("notifies onValueChange", () => {
    let latest: string | readonly string[] | undefined;
    renderGroup({
      onValueChange: (value: string | readonly string[]) => {
        latest = value;
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Default" }));
    expect(latest).toBe("default");
  });

  it("keeps one roving tab stop across items", () => {
    renderGroup();
    const buttons = screen.getAllByRole("button");
    const tabStops = buttons.filter((button) => button.getAttribute("tabindex") === "0");
    expect(tabStops.length).toBe(1);
  });

  it("composes consumer keyboard/focus handlers", () => {
    let keyDowns = 0;
    let focuses = 0;
    render(
      <ToggleGroup aria-label="Density">
        <ToggleGroupItem
          value="compact"
          onKeyDown={() => {
            keyDowns += 1;
          }}
          onFocus={() => {
            focuses += 1;
          }}
        >
          Compact
        </ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
      </ToggleGroup>,
    );

    const compact = screen.getByRole("button", { name: "Compact" });
    fireEvent.keyDown(compact, { key: "ArrowRight" });
    fireEvent.focus(compact);
    expect(keyDowns).toBe(1);
    expect(focuses).toBe(1);
  });

  it("excludes disabled items from the roving tab stop", () => {
    render(
      <ToggleGroup aria-label="Density">
        <ToggleGroupItem value="compact" disabled>
          Compact
        </ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
      </ToggleGroup>,
    );

    const [compact, fallback] = screen.getAllByRole("button");
    expect(compact?.hasAttribute("disabled")).toBe(true);
    expect(compact?.getAttribute("tabindex")).toBeNull();
    expect(fallback?.getAttribute("tabindex")).toBe("0");
  });

  it("does not render a sliding indicator by default or for multiple selection", () => {
    const { container, rerender } = renderGroup();
    expect(container.querySelector(".shin-toggle-group-indicator")).toBeNull();
    expect(
      screen.getByRole("group", { name: "Density" }).getAttribute("data-indicator"),
    ).toBeNull();

    rerender(
      <ToggleGroup aria-label="Density" type="multiple" indicator="sliding">
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(container.querySelector(".shin-toggle-group-indicator")).toBeNull();
    expect(
      screen.getByRole("group", { name: "Density" }).getAttribute("data-indicator"),
    ).toBeNull();
  });

  it("renders an opt-in sliding indicator and keeps selection semantics across variants", () => {
    for (const variant of ["soft", "outline", "ghost"] as const) {
      const { container, unmount } = render(
        <ToggleGroup
          aria-label="Density"
          variant={variant}
          orientation="vertical"
          indicator="sliding"
          defaultValue="default"
        >
          <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
          <ToggleGroupItem value="default">Default</ToggleGroupItem>
        </ToggleGroup>,
      );

      const group = screen.getByRole("group", { name: "Density" });
      expect(group.getAttribute("data-indicator")).toBe("sliding");
      expect(group.getAttribute("data-orientation")).toBe("vertical");
      const indicator = container.querySelector(".shin-toggle-group-indicator");
      expect(indicator?.getAttribute("aria-hidden")).toBe("true");
      expect(screen.getByRole("button", { name: "Default" }).getAttribute("aria-pressed")).toBe(
        "true",
      );

      fireEvent.click(screen.getByRole("button", { name: "Compact" }));
      expect(screen.getByRole("button", { name: "Compact" }).getAttribute("aria-pressed")).toBe(
        "true",
      );
      expect(screen.getByRole("button", { name: "Default" }).getAttribute("aria-pressed")).toBe(
        "false",
      );
      unmount();
    }
  });

  it("moves DOM focus with arrow keys after registration", () => {
    renderGroup();
    const [compact, fallback] = screen.getAllByRole("button");
    compact!.focus();
    fireEvent.keyDown(compact!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(fallback!);
  });

  it("navigates horizontally with arrow keys under RTL", () => {
    render(
      <div dir="rtl">
        <ToggleGroup aria-label="Density">
          <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
          <ToggleGroupItem value="default">Default</ToggleGroupItem>
          <ToggleGroupItem value="ultra">Ultra</ToggleGroupItem>
        </ToggleGroup>
      </div>,
    );
    const [compact, fallback] = screen.getAllByRole("button");

    compact!.focus();
    fireEvent.keyDown(compact!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(fallback!);

    fireEvent.keyDown(fallback!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(compact!);
  });

  it("supports group-level density, color, and disabled props", () => {
    render(
      <ToggleGroup aria-label="Filters" density="compact" color="accent" disabled>
        <ToggleGroupItem value="all">All</ToggleGroupItem>
        <ToggleGroupItem value="open">Open</ToggleGroupItem>
      </ToggleGroup>,
    );

    const group = screen.getByRole("group", { name: "Filters" });
    expect(group.getAttribute("data-density")).toBe("compact");
    expect(group.getAttribute("data-color")).toBe("accent");
    expect(group.getAttribute("data-disabled")).toBe("true");
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
  });
});
