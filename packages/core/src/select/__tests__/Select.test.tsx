import { describe, expect, it, mock, spyOn } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Button } from "../../button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "..";

describe("Custom Floating Select Primitive", () => {
  it("renders trigger and placeholder, then opens dropdown on click", async () => {
    let selected = "";
    render(
      <Select onValueChange={(val) => (selected = val)}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a fruit..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDefined();
    expect(screen.getByText("Choose a fruit...")).toBeDefined();
    expect(screen.queryByRole("listbox")).toBeNull();

    // Open dropdown
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeDefined();

    const options = screen.getAllByRole("option");
    expect(options.length).toBe(2);

    // Select second option
    fireEvent.click(options[1]!);
    expect(selected).toBe("banana");
    // The surface stays mounted for its exit animation (up to ~1s), which can
    // exceed the default 1s waitFor under full-suite CPU load.
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull(), { timeout: 3000 });
  });

  it("forwards the variant skin to the trigger surface", () => {
    render(
      <Select variant="filled">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("combobox").getAttribute("data-variant")).toBe("filled");
  });

  it("omits data-density by default and emits it when passed explicitly", () => {
    const { rerender } = render(
      <Select>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole("combobox").getAttribute("data-density")).toBeNull();

    rerender(
      <Select density="compact">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole("combobox").getAttribute("data-density")).toBe("compact");
  });

  it("focuses the first option without scrolling the page on open", () => {
    const focusSpy = spyOn(window.HTMLElement.prototype, "focus");
    try {
      render(
        <Select defaultOpen>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>,
      );

      // The portalled list is not positioned before floating-ui resolves, so
      // focus must not scroll the page towards its pre-position location.
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    } finally {
      focusSpy.mockRestore();
    }
  });

  it("opens with ArrowDown and focuses the first option", async () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>,
    );

    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeDefined();
    await waitFor(() =>
      expect(document.activeElement === screen.getAllByRole("option")[0]).toBe(true),
    );
  });

  it("opens at the last option with ArrowUp", async () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>,
    );

    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowUp" });
    expect(screen.getByRole("listbox")).toBeDefined();
    await waitFor(() => {
      const options = screen.getAllByRole("option");
      expect(document.activeElement === options[options.length - 1]).toBe(true);
    });
  });

  it("closes dropdown on Escape key", async () => {
    render(
      <Select defaultOpen>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">One</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("listbox")).toBeDefined();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });

  it("renders leftSlot and rightSlot on SelectItem", () => {
    render(
      <Select defaultOpen>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="profile"
            leftSlot={<span data-testid="avatar-icon">👤</span>}
            rightSlot={<span data-testid="status-dot">🟢</span>}
          >
            Profile
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByTestId("avatar-icon")).toBeDefined();
    expect(screen.getByTestId("status-dot")).toBeDefined();
    const option = screen.getByRole("option");
    expect(option.querySelector(".shin-select-item-slot-left")).not.toBeNull();
    expect(option.querySelector(".shin-select-item-slot-right")).not.toBeNull();
  });

  it("supports startSlot/endSlot on SelectItem with precedence over leftSlot/rightSlot", () => {
    render(
      <Select defaultOpen>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="profile"
            startSlot={<span data-testid="item-start">S</span>}
            endSlot={<span data-testid="item-end">E</span>}
            leftSlot={<span data-testid="item-legacy-left">L</span>}
            rightSlot={<span data-testid="item-legacy-right">R</span>}
          >
            Profile
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByTestId("item-start")).toBeDefined();
    expect(screen.getByTestId("item-end")).toBeDefined();
    expect(screen.queryByTestId("item-legacy-left")).toBeNull();
    expect(screen.queryByTestId("item-legacy-right")).toBeNull();
    const option = screen.getByRole("option");
    expect(option.querySelector(".shin-select-item-slot-left")).not.toBeNull();
    expect(option.querySelector(".shin-select-item-slot-right")).not.toBeNull();
  });

  it("render (element form) forwards default content into the custom trigger", () => {
    render(
      <Select>
        <SelectTrigger render={<button type="button" data-testid="custom-select-trigger" />} />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("custom-select-trigger");
    expect(trigger.getAttribute("role")).toBe("combobox");
    expect(trigger.querySelector(".shin-select-chevron")).not.toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeDefined();
  });

  it("render mode forwards outer children over the default content", () => {
    render(
      <Select>
        <SelectTrigger render={<button type="button" data-testid="custom-select-trigger" />}>
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">One</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("custom-select-trigger");
    expect(trigger.textContent).toContain("Pick one");
    expect(trigger.querySelector(".shin-select-chevron")).not.toBeNull();
  });

  it("render element with its own children keeps them and skips default content", () => {
    render(
      <Select>
        <SelectTrigger
          render={
            <button type="button" data-testid="custom-select-trigger">
              Own label
            </button>
          }
        />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("custom-select-trigger");
    expect(trigger.textContent).toBe("Own label");
    expect(trigger.querySelector(".shin-select-chevron")).toBeNull();
  });

  it("explicit trigger children override children on the rendered element", () => {
    render(
      <Select>
        <SelectTrigger
          render={
            <button type="button" data-testid="custom-select-trigger">
              Own label
            </button>
          }
        >
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("custom-select-trigger");
    expect(trigger.textContent).toContain("Pick one");
    expect(trigger.querySelector(".shin-select-chevron")).not.toBeNull();
  });

  it("render element owns its skin when reusing Button", () => {
    render(
      <Select>
        <SelectTrigger
          className="caller"
          render={<Button variant="outline" data-testid="custom-select-trigger" className="own" />}
        />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("custom-select-trigger");
    expect(trigger.className).toContain("shin-button");
    expect(trigger.className).not.toContain("shin-select-trigger");
    expect(trigger.className).not.toContain("shin-control");
    expect(trigger.className).toContain("own");
    expect(trigger.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);
  });

  it("render (function form) receives the resolved content and opens on click", () => {
    render(
      <Select>
        <SelectTrigger
          render={(props) => (
            <button type="button" data-testid="fn-trigger" onClick={props.onClick}>
              {props.children}
            </button>
          )}
        />
        <SelectContent>
          <SelectItem value="1">One</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("fn-trigger");
    expect(trigger.textContent).toContain("Select an option...");

    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeDefined();
  });
});

describe("Select explicit controlled mode", () => {
  it("treats value={undefined} as controlled and does not update internal selection", () => {
    const onChange = mock();
    render(
      <Select value={undefined} onValueChange={onChange} defaultOpen={true}>
        <SelectTrigger>
          <SelectValue placeholder="Choose..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    fireEvent.click(screen.getByRole("option", { name: "Apple" }));
    expect(onChange).toHaveBeenCalledWith("apple");
    // The parent did not update value, so the controlled select stays empty.
    expect(screen.getByText("Choose...")).toBeDefined();
  });
});

describe("Select pre-selected label resolution", () => {
  it("shows the getOptionLabel label of a pre-selected value before the dropdown opens", () => {
    render(
      <Select
        defaultValue="tok"
        getOptionLabel={(val) => (val === "tok" ? "Tokyo (ap-northeast-1)" : val)}
      >
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sin">Singapore (ap-southeast-1)</SelectItem>
          <SelectItem value="tok">Tokyo (ap-northeast-1)</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByText("Tokyo (ap-northeast-1)")).toBeDefined();
  });

  it("uses the SelectItem label prop for icon-only items", () => {
    render(
      <Select defaultValue="tok">
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tok" label="Tokyo (ap-northeast-1)">
            <span aria-hidden="true">🇯🇵</span>
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByText("Tokyo (ap-northeast-1)")).toBeDefined();
  });

  it("resolves the label of JSX item children for the closed trigger", async () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tok">
            <span>Tokyo (ap-northeast-1)</span>
          </SelectItem>
        </SelectContent>
      </Select>,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Tokyo (ap-northeast-1)" }));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Tokyo (ap-northeast-1)");
    expect(trigger.textContent).not.toContain("tok");
  });

  it("disables the hidden form input when the select is disabled", () => {
    const { container } = render(
      <Select name="fruit" defaultValue="apple" disabled>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"][name="fruit"]');
    expect(hidden?.disabled).toBe(true);
  });

  it("keeps the runtime label of wrapper-rendered items after the dropdown closes", async () => {
    function Options() {
      return (
        <>
          <SelectItem value="tok">Tokyo (ap-northeast-1)</SelectItem>
          <SelectItem value="sin">Singapore (ap-southeast-1)</SelectItem>
        </>
      );
    }

    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <Options />
        </SelectContent>
      </Select>,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Tokyo (ap-northeast-1)" }));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Tokyo (ap-northeast-1)");
    expect(trigger.textContent).not.toContain("tok");
  });

  it("drops the runtime label of an unmounted, unselected item", () => {
    function Options({ show }: { show: boolean }) {
      return show ? <SelectItem value="tok">Tokyo (ap-northeast-1)</SelectItem> : null;
    }

    const { rerender } = render(
      <Select value={undefined}>
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <Options show />
        </SelectContent>
      </Select>,
    );

    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Tokyo (ap-northeast-1)" })).toBeDefined();

    const treeWithOptions = (show: boolean, value?: string) => (
      <Select value={value}>
        <SelectTrigger>
          <SelectValue placeholder="Choose region..." />
        </SelectTrigger>
        <SelectContent>
          <Options show={show} />
        </SelectContent>
      </Select>
    );

    rerender(treeWithOptions(false, undefined));
    expect(screen.queryByRole("option", { name: "Tokyo (ap-northeast-1)" })).toBeNull();

    // The value was never selected; after its item unmounts its stale runtime
    // label must not resolve.
    rerender(treeWithOptions(false, "tok"));
    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("tok");
    expect(trigger.textContent).not.toContain("Tokyo");
  });

  it("resets uncontrolled value on native form reset even without a name", () => {
    render(
      <form data-testid="fruit-form">
        <Select defaultValue="apple">
          <SelectTrigger>
            <SelectValue placeholder="Choose a fruit..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
          </SelectContent>
        </Select>
      </form>,
    );

    const trigger = screen.getByRole("combobox");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(trigger.textContent).toContain("Banana");

    fireEvent.reset(screen.getByTestId("fruit-form"));
    expect(trigger.textContent).toContain("Apple");
  });

  it("restores the placeholder on native form reset when no defaultValue is set", () => {
    render(
      <form data-testid="placeholder-form">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a fruit..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
          </SelectContent>
        </Select>
      </form>,
    );

    const trigger = screen.getByRole("combobox");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(trigger.textContent).toContain("Banana");

    fireEvent.reset(screen.getByTestId("placeholder-form"));
    expect(trigger.textContent).toContain("Choose a fruit...");
  });
});

describe("Select field contract", () => {
  it("renders label, description, and required wiring on the trigger", () => {
    const { container } = render(
      <Select label="Fruit" description="Pick your favourite." required>
        <SelectTrigger>
          <SelectValue placeholder="Choose..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "Fruit" });
    const label = screen.getByText("Fruit");
    const description = screen.getByText("Pick your favourite.");
    expect(label.tagName).toBe("LABEL");
    expect(label.getAttribute("for")).toBe(trigger.id);
    expect(trigger.getAttribute("aria-labelledby")).toContain(label.id);
    expect(trigger.getAttribute("aria-describedby")).toContain(description.id);
    expect(trigger.getAttribute("aria-required")).toBe("true");
    expect(trigger.getAttribute("aria-invalid")).toBeNull();
    expect(container.querySelector(".shin-select-field")).not.toBeNull();
  });

  it("renders error with precedence over description and marks the trigger invalid", () => {
    const { container } = render(
      <Select label="Fruit" description="Pick one." error="Selection required">
        <SelectTrigger>
          <SelectValue placeholder="Choose..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox");
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Selection required");
    expect(screen.queryByText("Pick one.")).toBeNull();
    expect(trigger.getAttribute("aria-describedby")).toBe(error.id);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("data-invalid")).toBe("true");
    expect(container.querySelector(".shin-select-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("prefers description over the deprecated helperText alias", () => {
    const { rerender } = render(
      <Select description="Canonical hint" helperText="Legacy hint">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole("combobox");
    expect(screen.getByText("Canonical hint")).toBeDefined();
    expect(screen.queryByText("Legacy hint")).toBeNull();
    expect(trigger.getAttribute("aria-describedby")).toContain(
      screen.getByText("Canonical hint").id,
    );

    rerender(
      <Select helperText="Legacy hint">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(trigger.getAttribute("aria-describedby")).toContain(screen.getByText("Legacy hint").id);
  });

  it("keeps the DOM unchanged when no field props are passed", () => {
    const { container } = render(
      <Select>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(container.querySelector(".shin-select-field")).toBeNull();
    expect(container.querySelector(".shin-select-control")).toBeNull();
  });
});

describe("Select clearable", () => {
  it("does not render a clear button by default", () => {
    render(
      <Select defaultValue="apple">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
  });

  it("clears an uncontrolled selection and returns focus to the trigger", () => {
    const onValueChange = mock(() => {});
    render(
      <Select defaultValue="apple" clearable onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choose..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Apple");
    const clear = screen.getByRole("button", { name: "Clear selection" });
    expect(clear.tagName).toBe("BUTTON");
    expect(clear.getAttribute("type")).toBe("button");
    expect(trigger.contains(clear)).toBe(false);

    clear.focus();
    fireEvent.click(clear);
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(trigger.textContent).toContain("Choose...");
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("calls onValueChange with an empty string for controlled selections", () => {
    const onValueChange = mock(() => {});
    render(
      <Select value="apple" clearable clearLabel="Remove fruit" onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choose..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove fruit" }));
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(screen.getByRole("combobox").textContent).toContain("Apple");
  });

  it("hides the clear button when disabled or empty", () => {
    const { unmount } = render(
      <Select defaultValue="apple" clearable disabled>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();

    unmount();
    render(
      <Select clearable>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
  });
});

describe("Select async and empty states", () => {
  it("renders a loading status, marks the trigger busy, and hides options", () => {
    render(
      <Select defaultOpen loading loadingContent="Loading regions...">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sin">Singapore</SelectItem>
        </SelectContent>
      </Select>,
    );

    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Loading regions...");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByRole("combobox").getAttribute("aria-busy")).toBe("true");
  });

  it("renders errorContent with role=alert instead of options", () => {
    render(
      <Select defaultOpen errorContent="Failed to load regions">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sin">Singapore</SelectItem>
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("alert").textContent).toBe("Failed to load regions");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByRole("combobox").getAttribute("aria-busy")).toBeNull();
  });

  it("renders emptyContent when there are no items", () => {
    const { rerender } = render(
      <Select defaultOpen emptyContent="No regions available">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{null}</SelectContent>
      </Select>,
    );

    expect(screen.getByRole("status").textContent).toBe("No regions available");
    expect(screen.queryByRole("option")).toBeNull();

    rerender(
      <Select defaultOpen emptyContent="No regions available">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sin">Singapore</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.queryByText("No regions available")).toBeNull();
    expect(screen.getByRole("option", { name: "Singapore" })).toBeDefined();
  });

  it("inherits wrapper density for portaled content when omitted and lets explicit density win", () => {
    const { unmount } = render(
      <div data-density="compact">
        <Select defaultOpen>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sg">Singapore</SelectItem>
          </SelectContent>
        </Select>
      </div>,
    );
    const content = document.querySelector(".shin-select-content");
    expect(content?.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("option", { name: "Singapore" }).closest("[data-density]")).toBe(
      content,
    );
    // Trigger keeps only explicit density; wrapper tokens style it via CSS.
    expect(screen.getByRole("combobox").getAttribute("data-density")).toBeNull();
    unmount();

    const outside = render(
      <Select defaultOpen>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sg">Singapore</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(document.querySelector(".shin-select-content")?.getAttribute("data-density")).toBeNull();
    outside.unmount();

    render(
      <div data-density="compact">
        <Select density="ultra" defaultOpen>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sg">Singapore</SelectItem>
          </SelectContent>
        </Select>
      </div>,
    );
    expect(document.querySelector(".shin-select-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  it("renders emptyContent for conditional/mapped empty children and focuses async loaded options", () => {
    const items: string[] = [];
    const showExtra = false;
    const { rerender } = render(
      <Select defaultOpen emptyContent="No options">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
          {showExtra && <SelectItem value="extra">Extra</SelectItem>}
        </SelectContent>
      </Select>,
    );
    expect(screen.getByText("No options")).toBeDefined();

    rerender(
      <Select defaultOpen loading emptyContent="No options">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );

    rerender(
      <Select defaultOpen loading={false} emptyContent="No options">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(document.activeElement?.textContent).toBe("Alpha");
  });
});
