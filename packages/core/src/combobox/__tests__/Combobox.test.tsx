import { describe, expect, it, mock, spyOn } from "bun:test";
import { readFormValues } from "@punctul/primitives/form";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { Button } from "../../button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
} from "../index";

describe("<Combobox /> Component", () => {
  it("forwards the variant skin to the trigger surface", () => {
    render(
      <Combobox variant="flush">
        <ComboboxTrigger placeholder="Select framework..." />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    expect(screen.getByRole("combobox").getAttribute("data-variant")).toBe("flush");
  });

  it("omits data-density by default and emits it when passed explicitly", () => {
    const { rerender } = render(
      <Combobox>
        <ComboboxTrigger placeholder="Select framework..." />
      </Combobox>,
    );
    expect(screen.getByRole("combobox").getAttribute("data-density")).toBeNull();

    rerender(
      <Combobox density="compact">
        <ComboboxTrigger placeholder="Select framework..." />
      </Combobox>,
    );
    expect(screen.getByRole("combobox").getAttribute("data-density")).toBe("compact");
  });

  it("renders trigger with placeholder and opens content on click", () => {
    render(
      <Combobox>
        <ComboboxTrigger placeholder="Select framework..." />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxItem value="react">React</ComboboxItem>
            <ComboboxItem value="vue">Vue</ComboboxItem>
            <ComboboxItem value="svelte">Svelte</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDefined();
    expect(screen.getByText("Select framework...")).toBeDefined();

    // Click trigger to open
    fireEvent.click(trigger);
    expect(screen.getByPlaceholderText("Search framework...")).toBeDefined();
    expect(screen.getByText("React")).toBeDefined();
    expect(screen.getByText("Vue")).toBeDefined();
    expect(screen.getByText("Svelte")).toBeDefined();
  });

  it("exposes a single combobox role (input when open, trigger when closed)", () => {
    render(
      <Combobox>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    // Closed: the trigger is the combobox.
    const closed = screen.getAllByRole("combobox");
    expect(closed).toHaveLength(1);
    expect(closed[0]?.tagName).toBe("BUTTON");

    fireEvent.click(closed[0] as HTMLElement);

    // Open: only the search input is a combobox.
    const open = screen.getAllByRole("combobox");
    expect(open).toHaveLength(1);
    expect(open[0]?.tagName).toBe("INPUT");
    expect((closed[0] as HTMLElement).getAttribute("aria-activedescendant")).toBeNull();
  });

  it("focuses the search input without scrolling the page on open", () => {
    const focusSpy = spyOn(window.HTMLInputElement.prototype, "focus");
    try {
      render(
        <Combobox defaultOpen>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxInput placeholder="Search framework..." />
            <ComboboxList>
              <ComboboxItem value="react">React</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );

      expect(screen.getByPlaceholderText("Search framework...")).toBeDefined();
      // `preventScroll` stops the browser jumping to the portalled surface's
      // pre-position (end-of-body) location before floating-ui places it.
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    } finally {
      focusSpy.mockRestore();
    }
  });

  it("does not hijack Home/End inside the search input", () => {
    render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput />
          <ComboboxList>
            <ComboboxItem value="a">Alpha</ComboboxItem>
            <ComboboxItem value="b">Beta</ComboboxItem>
            <ComboboxItem value="c">Gamma</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByPlaceholderText("Search options...");
    const before = input.getAttribute("aria-activedescendant");
    expect(before).not.toBeNull();

    fireEvent.keyDown(input, { key: "End" });

    // Home/End must move the text caret, not the active option.
    expect(input.getAttribute("aria-activedescendant")).toBe(before);
  });

  it("filters items based on input search query", () => {
    render(
      <Combobox defaultOpen={true}>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxItem value="react">React</ComboboxItem>
            <ComboboxItem value="vue">Vue</ComboboxItem>
            <ComboboxItem value="angular">Angular</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByPlaceholderText("Search framework...");
    expect(screen.getByText("React")).toBeDefined();
    expect(screen.getByText("Angular")).toBeDefined();

    // Type "re"
    fireEvent.change(input, { target: { value: "re" } });
    expect(screen.getByText("React")).toBeDefined();
    expect(screen.queryByText("Angular")).toBeNull();

    // Type query with no match
    fireEvent.change(input, { target: { value: "xyz" } });
    expect(screen.getByText("No framework found.")).toBeDefined();
  });

  it("handles single selection and calls onValueChange", () => {
    const onValueChange = mock(() => {});

    render(
      <Combobox defaultOpen={true} onValueChange={onValueChange}>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="tokyo">Tokyo</ComboboxItem>
            <ComboboxItem value="paris">Paris</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const item = screen.getByText("Tokyo");
    fireEvent.click(item);

    expect(onValueChange).toHaveBeenCalledWith("tokyo");
  });

  it("handles multiple selection and tags display", () => {
    const onValueChange = mock(() => {});

    render(
      <Combobox multiple defaultOpen={true} onValueChange={onValueChange}>
        <ComboboxTrigger placeholder="Choose tags..." />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="frontend">Frontend</ComboboxItem>
            <ComboboxItem value="backend">Backend</ComboboxItem>
            <ComboboxItem value="devops">DevOps</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    fireEvent.click(screen.getByText("Frontend"));
    expect(onValueChange).toHaveBeenCalledWith(["frontend"]);
  });

  it("removes the last tag with Backspace or Delete on the closed trigger", () => {
    const onValueChange = mock(() => {});

    render(
      <Combobox multiple defaultValue={["frontend", "backend"]} onValueChange={onValueChange}>
        <ComboboxTrigger aria-label="Tags" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="frontend">Frontend</ComboboxItem>
            <ComboboxItem value="backend">Backend</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger.getAttribute("aria-keyshortcuts")).toBe("Backspace Delete");

    fireEvent.keyDown(trigger, { key: "Delete" });
    expect(onValueChange).toHaveBeenLastCalledWith(["frontend"]);

    fireEvent.keyDown(trigger, { key: "Backspace" });
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps focus on ComboboxInput when clicking an item in multiple mode", () => {
    render(
      <Combobox multiple defaultOpen>
        <ComboboxInput aria-label="Search tags" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="frontend">Frontend</ComboboxItem>
            <ComboboxItem value="backend">Backend</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByRole("combobox", { name: "Search tags" });
    input.focus();
    const item = screen.getByRole("option", { name: "Frontend" });
    const mouseDownEvent = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    item.dispatchEvent(mouseDownEvent);
    fireEvent.click(item);

    expect(mouseDownEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input);
  });

  it("handles keyboard navigation with Enter selection", () => {
    const onValueChange = mock(() => {});

    render(
      <Combobox defaultOpen={true} onValueChange={onValueChange}>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="opt1">Option 1</ComboboxItem>
            <ComboboxItem value="opt2">Option 2</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const content = document.querySelector(".shin-combobox-content") as HTMLDivElement;

    // Arrow down moves to Option 2
    fireEvent.keyDown(content, { key: "ArrowDown" });
    fireEvent.keyDown(content, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledWith("opt2");
  });

  it("render (element form) forwards auto display content into a custom trigger", () => {
    render(
      <Combobox>
        <ComboboxTrigger
          placeholder="Select framework..."
          render={<button type="button" data-testid="custom-combobox-trigger" />}
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByTestId("custom-combobox-trigger");
    expect(trigger.getAttribute("role")).toBe("combobox");
    expect(trigger.textContent).toContain("Select framework...");
    expect(trigger.querySelector(".shin-combobox-arrow")).not.toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByText("React")).toBeDefined();
  });

  it("render element with its own children keeps them and skips default content", () => {
    render(
      <Combobox>
        <ComboboxTrigger
          render={
            <button type="button" data-testid="custom-combobox-trigger">
              Own value
            </button>
          }
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByTestId("custom-combobox-trigger");
    expect(trigger.textContent).toBe("Own value");
    expect(trigger.querySelector(".shin-combobox-arrow")).toBeNull();
  });

  it("render element owns its skin when reusing Button", () => {
    render(
      <Combobox>
        <ComboboxTrigger
          className="caller"
          render={
            <Button variant="outline" data-testid="custom-combobox-trigger" className="own" />
          }
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByTestId("custom-combobox-trigger");
    expect(trigger.className).toContain("shin-button");
    expect(trigger.className).not.toContain("shin-combobox-trigger");
    expect(trigger.className).not.toContain("shin-control");
    expect(trigger.className).toContain("own");
    expect(trigger.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);
  });

  it("render (function form) receives content and toggles on click", () => {
    render(
      <Combobox>
        <ComboboxTrigger
          render={(props) => (
            <button type="button" data-testid="fn-combobox-trigger" onClick={props.onClick}>
              {props.children}
            </button>
          )}
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    fireEvent.click(screen.getByTestId("fn-combobox-trigger"));
    expect(screen.getByText("React")).toBeDefined();
  });
});

describe("Combobox trigger-mode virtual focus", () => {
  it("announces the active option through aria-activedescendant", () => {
    render(
      <Combobox defaultOpen={true}>
        <ComboboxTrigger placeholder="Pick one" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
            <ComboboxItem value="vue">Vue</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByRole("combobox");
    const activeId = trigger.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId!)?.textContent).toBe("React");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const nextId = trigger.getAttribute("aria-activedescendant");
    expect(nextId).not.toBe(activeId);
    expect(document.getElementById(nextId!)?.textContent).toBe("Vue");
  });
});

describe("Combobox selected label persistence", () => {
  it("keeps the selected label after the popup unmounts", () => {
    render(
      <Combobox>
        <ComboboxTrigger placeholder="Pick framework" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="vite">Vite 6</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Vite 6" }));

    expect(screen.getByRole("combobox").textContent).toContain("Vite 6");
    expect(screen.getByRole("combobox").textContent).not.toBe("vite");
  });
});

describe("Combobox pre-selected label resolution", () => {
  it("displays the getOptionLabel label of a pre-selected value before the popup ever opens", () => {
    render(
      <Combobox
        defaultValue="next"
        getOptionLabel={(val) =>
          val === "next" ? "Next.js 16 (App Router)" : val === "react" ? "React 19 Pure" : val
        }
      >
        <ComboboxTrigger placeholder="Pick framework" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="next">Next.js 16 (App Router)</ComboboxItem>
            <ComboboxItem value="react">React 19 Pure</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    // The popup has never mounted, so no ComboboxItem has registered a label.
    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Next.js 16 (App Router)");
    expect(trigger.textContent).not.toContain("next");
  });

  it("labels multiple-selection tags via getOptionLabel on first render", () => {
    render(
      <Combobox
        multiple
        defaultValue={["react", "bun"]}
        getOptionLabel={(val) =>
          val === "react" ? "React 19 Pure" : val === "bun" ? "Bun Runtime" : val
        }
      >
        <ComboboxTrigger placeholder="Pick frameworks" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React 19 Pure</ComboboxItem>
            <ComboboxItem value="bun">Bun Runtime</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    expect(screen.getByText("React 19 Pure")).toBeDefined();
    expect(screen.getByText("Bun Runtime")).toBeDefined();
  });

  it("registers the label of non-string item children after the popup opens", () => {
    render(
      <Combobox>
        <ComboboxTrigger placeholder="Pick framework" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="vite">
              <span>Vite 6</span>
            </ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Vite 6" }));

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Vite 6");
    expect(trigger.textContent).not.toContain("vite");
  });

  it("disables hidden form inputs when the combobox is disabled", () => {
    const { container } = render(
      <Combobox name="frameworks" multiple defaultValue={["react", "vue"]} disabled>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
            <ComboboxItem value="vue">Vue</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const hidden = Array.from(
      container.querySelectorAll<HTMLInputElement>('input[type="hidden"][name="frameworks"]'),
    );
    expect(hidden).toHaveLength(2);
    expect(hidden.every((input) => input.disabled)).toBe(true);
  });

  it("keeps a multiple selection as an array for Form/useForm schemas", () => {
    const { container } = render(
      <form>
        <Combobox name="frameworks" multiple defaultValue={["react"]}>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="react">React</ComboboxItem>
              <ComboboxItem value="vue">Vue</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </form>,
    );

    const form = container.querySelector("form") as HTMLFormElement;
    expect(readFormValues(form).frameworks).toEqual(["react"]);
  });

  it("groups options under accessible headings with separators", () => {
    render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxGroup>
              <ComboboxLabel>Frameworks</ComboboxLabel>
              <ComboboxItem value="react">React</ComboboxItem>
              <ComboboxItem value="vite">Vite</ComboboxItem>
            </ComboboxGroup>
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxLabel>Runtimes</ComboboxLabel>
              <ComboboxItem value="bun">Bun</ComboboxItem>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    expect(screen.getByRole("group", { name: "Frameworks" })).toBeDefined();
    expect(screen.getByRole("group", { name: "Runtimes" })).toBeDefined();
    expect(document.querySelector(".shin-menu-separator")).not.toBeNull();

    fireEvent.change(screen.getByPlaceholderText("Search framework..."), {
      target: { value: "bun" },
    });
    expect(screen.getByRole("option", { name: "Bun" })).toBeDefined();
    expect(screen.queryByRole("option", { name: "React" })).toBeNull();
  });

  it("keeps keyboard order in DOM order after item updates and disabled toggles", () => {
    function Harness({
      gammaLabel,
      gammaDisabled,
    }: {
      gammaLabel: string;
      gammaDisabled?: boolean;
    }) {
      return (
        <Combobox defaultOpen>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="alpha">Alpha</ComboboxItem>
              <ComboboxItem value="beta">Beta</ComboboxItem>
              <ComboboxItem value="gamma" label={gammaLabel} disabled={Boolean(gammaDisabled)}>
                Gamma
              </ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      );
    }

    const { rerender } = render(<Harness gammaLabel="Gamma" />);
    const content = document.querySelector(".shin-combobox-content") as HTMLDivElement;
    rerender(<Harness gammaLabel="Gamma updated" />);

    fireEvent.keyDown(content, { key: "ArrowDown" });
    expect(
      document.querySelector(".shin-combobox-item[data-active='true']")?.textContent,
    ).toContain("Beta");

    rerender(<Harness gammaLabel="Gamma updated" gammaDisabled />);
    rerender(<Harness gammaLabel="Gamma updated" gammaDisabled={false} />);
    fireEvent.keyDown(content, { key: "Home" });
    fireEvent.keyDown(content, { key: "ArrowDown" });
    expect(
      document.querySelector(".shin-combobox-item[data-active='true']")?.textContent,
    ).toContain("Beta");
  });

  it("orders dynamically mounted options by DOM position", () => {
    function Harness({ showMiddle }: { showMiddle: boolean }) {
      return (
        <Combobox defaultOpen>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="alpha">Alpha</ComboboxItem>
              {showMiddle && <ComboboxItem value="beta">Beta</ComboboxItem>}
              <ComboboxItem value="gamma">Gamma</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      );
    }

    const { rerender } = render(<Harness showMiddle={false} />);
    rerender(<Harness showMiddle />);
    const content = document.querySelector(".shin-combobox-content") as HTMLDivElement;
    fireEvent.keyDown(content, { key: "ArrowDown" });
    expect(
      document.querySelector(".shin-combobox-item[data-active='true']")?.textContent,
    ).toContain("Beta");
  });

  it("composes a consumer onKeyDown on ComboboxContent", () => {
    const onKeyDown = mock(() => {});
    const onValueChange = mock(() => {});
    render(
      <Combobox defaultOpen onValueChange={onValueChange}>
        <ComboboxTrigger />
        <ComboboxContent onKeyDown={onKeyDown}>
          <ComboboxList>
            <ComboboxItem value="first">First</ComboboxItem>
            <ComboboxItem value="second">Second</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const content = document.querySelector(".shin-combobox-content") as HTMLDivElement;
    fireEvent.keyDown(content, { key: "ArrowDown" });
    fireEvent.keyDown(content, { key: "Enter" });

    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenCalledWith("second");
  });

  it("refocuses the input when reopened while the exit transition is still mounted", () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen(false)}>
            close
          </button>
          <button type="button" onClick={() => setOpen(true)}>
            open
          </button>
          <Combobox open={open} onOpenChange={setOpen}>
            <ComboboxTrigger />
            <ComboboxContent>
              <ComboboxInput placeholder="Rapid search" />
              <ComboboxList>
                <ComboboxItem value="a">Alpha</ComboboxItem>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </>
      );
    }

    render(<Harness />);
    const input = screen.getByPlaceholderText("Rapid search");
    const closeButton = screen.getByRole("button", { name: "close" });
    act(() => {
      closeButton.focus();
    });
    fireEvent.click(closeButton);

    expect(screen.getByPlaceholderText("Rapid search")).toBe(input);
    fireEvent.click(screen.getByRole("button", { name: "open" }));
    expect(document.activeElement).toBe(input);
  });

  it("forwards root ARIA state to the combobox input", () => {
    render(
      <Combobox
        defaultOpen
        aria-invalid="true"
        aria-describedby="email-error"
        required
        aria-errormessage="email-err"
      >
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Aria search" />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByRole("combobox");
    expect(input.tagName).toBe("INPUT");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toContain("email-error");
    expect(input.getAttribute("aria-required")).toBe("true");
    expect(input.getAttribute("aria-errormessage")).toContain("email-err");
  });

  it("merges consumer aria-describedby on ComboboxInput with the root value", () => {
    render(
      <Combobox defaultOpen aria-describedby="root-help">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput aria-describedby="own-help" placeholder="Merge search" />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const describedBy = screen.getByRole("combobox").getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("root-help");
    expect(describedBy).toContain("own-help");
  });

  it("ignores Enter and arrow navigation during IME composition", () => {
    render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search..." />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
            <ComboboxItem value="vue">Vue</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByPlaceholderText("Search...");
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(screen.getByRole("listbox")).toBeDefined();
  });
});

describe("Combobox field contract", () => {
  it("wires label, description, and required to the trigger", () => {
    const { container } = render(
      <Combobox label="Framework" description="Pick one." required>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByRole("combobox", { name: "Framework" });
    const label = screen.getByText("Framework");
    const description = screen.getByText("Pick one.");
    expect(trigger.getAttribute("aria-labelledby")).toContain(label.id);
    expect(trigger.getAttribute("aria-describedby")).toContain(description.id);
    expect(trigger.getAttribute("aria-required")).toBe("true");
    expect(container.querySelector(".shin-combobox-field")).not.toBeNull();
  });

  it("wires field ARIA to the search input when open", () => {
    render(
      <Combobox defaultOpen label="Framework" description="Pick one.">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const input = screen.getByRole("combobox");
    expect(input.tagName).toBe("INPUT");
    const label = screen.getByText("Framework");
    const description = screen.getByText("Pick one.");
    expect(input.getAttribute("aria-labelledby")).toContain(label.id);
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
  });

  it("renders error with role=alert and precedence over description", () => {
    const { container } = render(
      <Combobox defaultOpen label="Framework" description="Pick one." error="Required">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Required");
    expect(screen.queryByText("Pick one.")).toBeNull();
    const input = screen.getByRole("combobox");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(error.id);
    expect(container.querySelector(".shin-combobox-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("wires description to the trigger", () => {
    render(
      <Combobox description="Canonical hint">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    const trigger = screen.getByRole("combobox");
    expect(screen.getByText("Canonical hint")).toBeDefined();
    expect(trigger.getAttribute("aria-describedby")).toContain(
      screen.getByText("Canonical hint").id,
    );
  });

  it("describes the multiple-selection removal shortcut when tags exist", () => {
    const { unmount } = render(
      <Combobox multiple defaultValue={["react"]} description="Pick frameworks.">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const hint = screen.getByText("Press Backspace or Delete to remove the last selected value.");
    const trigger = screen.getByRole("combobox");
    expect(trigger.getAttribute("aria-describedby")).toContain(hint.id);
    expect(trigger.getAttribute("aria-describedby")).toContain(
      screen.getByText("Pick frameworks.").id,
    );

    unmount();
    render(
      <Combobox multiple defaultValue={[]} description="Pick frameworks.">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(
      screen.queryByText("Press Backspace or Delete to remove the last selected value."),
    ).toBeNull();
  });
});

describe("Combobox clearable", () => {
  it("does not render a clear button by default", () => {
    render(
      <Combobox defaultValue="react">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
  });

  it("clears a single uncontrolled selection", () => {
    const onValueChange = mock(() => {});
    render(
      <Combobox
        defaultValue="react"
        getOptionLabel={(val) => (val === "react" ? "React" : val)}
        clearable
        onValueChange={onValueChange}
      >
        <ComboboxTrigger placeholder="Pick framework" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("React");
    const clear = screen.getByRole("button", { name: "Clear selection" });
    expect(trigger.contains(clear)).toBe(false);
    expect(clear.tagName).toBe("BUTTON");

    clear.focus();
    fireEvent.click(clear);
    expect(onValueChange).toHaveBeenCalledWith(undefined);
    expect(trigger.textContent).toContain("Pick framework");
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("clears a controlled value and respects clearLabel", () => {
    const onValueChange = mock(() => {});
    render(
      <Combobox
        value={["react"]}
        multiple
        clearable
        clearLabel="Clear frameworks"
        onValueChange={onValueChange}
      >
        <ComboboxTrigger placeholder="Pick frameworks" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear frameworks" }));
    expect(onValueChange).toHaveBeenCalledWith([]);
    expect(screen.getByRole("combobox").textContent).toContain("react");
  });

  it("hides the clear button when disabled or empty", () => {
    const { unmount } = render(
      <Combobox defaultValue="react" clearable disabled>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();

    unmount();
    render(
      <Combobox clearable>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
  });
});

describe("Combobox async states", () => {
  it("renders a loading status row and marks controls busy", () => {
    render(
      <Combobox defaultOpen loading loadingContent="Loading frameworks...">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Loading frameworks...");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByRole("option")).toBeNull();
    const input = screen.getByRole("combobox");
    expect(input.tagName).toBe("INPUT");
    expect(input.getAttribute("aria-busy")).toBe("true");
    const trigger = document.querySelector<HTMLButtonElement>(".shin-combobox-trigger");
    expect(trigger?.getAttribute("aria-busy")).toBe("true");
  });

  it("renders errorContent with role=alert instead of options", () => {
    render(
      <Combobox defaultOpen errorContent="Failed to load frameworks">
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );

    expect(screen.getByRole("alert").textContent).toBe("Failed to load frameworks");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByRole("combobox").getAttribute("aria-busy")).toBeNull();
  });

  it("inherits wrapper density for portaled content when omitted and lets explicit density win", () => {
    const { unmount } = render(
      <div data-density="compact">
        <Combobox defaultOpen>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="react">React</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>,
    );
    const content = document.querySelector(".shin-combobox-content");
    expect(content?.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("option", { name: "React" }).closest("[data-density]")).toBe(content);
    expect(
      document.querySelector(".shin-combobox-trigger")?.getAttribute("data-density"),
    ).toBeNull();
    unmount();

    const outside = render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="react">React</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    expect(
      document.querySelector(".shin-combobox-content")?.getAttribute("data-density"),
    ).toBeNull();
    outside.unmount();

    render(
      <div data-density="compact">
        <Combobox density="ultra" defaultOpen>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="react">React</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>,
    );
    expect(document.querySelector(".shin-combobox-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  it("clears aria-activedescendant and data-active when all filtered options are disabled", () => {
    render(
      <Combobox defaultOpen>
        <ComboboxTrigger />
        <ComboboxContent>
          <ComboboxInput placeholder="Filter" />
          <ComboboxList>
            <ComboboxItem value="a" disabled>
              Alpha
            </ComboboxItem>
            <ComboboxItem value="b" disabled>
              Beta
            </ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    const input = screen.getByPlaceholderText("Filter");
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
    expect(document.querySelector('[role="option"][data-active="true"]')).toBeNull();
  });
});
