import { describe, expect, it, mock, spyOn } from "bun:test";
import { readFormValues } from "@punctul/primitives/form";
import { fireEvent, render, screen } from "@testing-library/react";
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
});
