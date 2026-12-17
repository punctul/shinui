import { describe, expect, it, mock, spyOn } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Button } from "../../button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../Select";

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
});
