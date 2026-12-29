import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  type ComponentProps,
  type ComponentPropsWithRef,
  createRef,
  memo,
  type ReactElement,
  type ReactNode,
} from "react";
import { Slot } from "../render/Slot";

describe("Slot (clone-free element merging for the render prop)", () => {
  test("injects props onto the single child element", () => {
    render(
      <Slot id="field" aria-describedby="hint">
        <button type="button">Save</button>
      </Slot>,
    );

    const button = screen.getByRole("button", { name: "Save" });
    expect(button.id).toBe("field");
    expect(button.getAttribute("aria-describedby")).toBe("hint");
  });

  test("explicit child props win over injected props", () => {
    render(
      <Slot id="injected" name="injected-name">
        <button type="button" id="own" name="own-name">
          Save
        </button>
      </Slot>,
    );

    const button = screen.getByRole("button");
    expect(button.id).toBe("own");
    expect(button.getAttribute("name")).toBe("own-name");
  });

  test("returns null for non-element children", () => {
    const { container } = render(<Slot>plain text</Slot>);
    expect(container.textContent).toBe("");
  });

  test("passes thenable children through unchanged", () => {
    const thenable = Promise.resolve(<span>Async</span>);
    const result = Slot({ children: thenable as unknown as ReactNode });
    expect(result).toBe(thenable as unknown as ReactElement);
  });

  test("merges slot and child refs onto the same element", () => {
    const slotRef = createRef<HTMLButtonElement>();
    const childRef = createRef<HTMLButtonElement>();

    render(
      <Slot ref={slotRef}>
        <button type="button" ref={childRef}>
          Save
        </button>
      </Slot>,
    );

    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Save",
    });
    expect(slotRef.current).toBe(button);
    expect(childRef.current).toBe(button);
  });

  test("works with function components that accept ref as a prop", () => {
    function FancyButton({ ref, ...props }: ComponentPropsWithRef<"button">) {
      return <button type="button" data-fancy="true" ref={ref} {...props} />;
    }

    const slotRef = createRef<HTMLButtonElement>();
    render(
      <Slot ref={slotRef}>
        <FancyButton>Fancy</FancyButton>
      </Slot>,
    );

    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Fancy",
    });
    expect(button.getAttribute("data-fancy")).toBe("true");
    expect(slotRef.current).toBe(button);
  });

  test("composes event handlers in child then slot order", () => {
    const calls: string[] = [];
    render(
      <Slot onClick={() => calls.push("slot")}>
        <button type="button" onClick={() => calls.push("child")}>
          Click
        </button>
      </Slot>,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(calls).toEqual(["child", "slot"]);
  });

  test("skips the slot handler when the child prevents the default", () => {
    const calls: string[] = [];
    render(
      <Slot onClick={() => calls.push("slot")}>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            calls.push("child");
          }}
        >
          Click
        </button>
      </Slot>,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(calls).toEqual(["child"]);
  });

  test("joins class names with child classes last", () => {
    render(
      <Slot className="px-2 text-red-500">
        <button type="button" className="px-4">
          Save
        </button>
      </Slot>,
    );

    expect(screen.getByRole("button").className).toBe("px-2 text-red-500 px-4");
  });

  test("injects content over the element's own children", () => {
    render(
      <Slot content={<span>Injected</span>}>
        <button type="button">Own</button>
      </Slot>,
    );

    expect(screen.queryByText("Own")).toBeNull();
    expect(screen.getByText("Injected")).toBeDefined();
  });

  test("keeps the element's own children when content is undefined", () => {
    render(
      <Slot id="x">
        <button type="button">Own</button>
      </Slot>,
    );

    expect(screen.getByText("Own")).toBeDefined();
  });

  test("drops an injected type for anchor children", () => {
    render(
      <Slot type="button">
        <a href="/settings">Settings</a>
      </Slot>,
    );

    const link = screen.getByRole("link", { name: "Settings" });
    expect(link.getAttribute("type")).toBeNull();
  });

  test("keeps an explicitly set child type", () => {
    render(
      <Slot type="button">
        <button type="submit">Submit</button>
      </Slot>,
    );

    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });

  test("preserves the element key", () => {
    const element = Slot({
      children: (
        <button key="row-1" type="button">
          Row
        </button>
      ),
    });
    expect(element?.key).toBe("row-1");
  });

  test("supports memo components", () => {
    const MemoButton = memo(function MemoButton(props: ComponentProps<"button">) {
      return <button type="button" {...props} />;
    });

    render(
      <Slot id="memo" aria-label="Memo">
        <MemoButton>Memo</MemoButton>
      </Slot>,
    );

    const button = screen.getByRole("button", { name: "Memo" });
    expect(button.id).toBe("memo");
  });

  test("merges style objects and deduplicates aria-describedby ids", () => {
    render(
      <Slot
        style={{ color: "red", padding: "4px" }}
        aria-describedby="hint-a hint-b"
        aria-errormessage="err-a"
      >
        <button
          type="button"
          style={{ color: "blue", margin: "2px" }}
          aria-describedby="hint-b hint-c"
          aria-errormessage="err-b"
        >
          Merged
        </button>
      </Slot>,
    );

    const button = screen.getByRole("button", { name: "Merged" });
    expect(button.style.color).toBe("blue");
    expect(button.style.padding).toBe("4px");
    expect(button.style.margin).toBe("2px");
    expect(button.getAttribute("aria-describedby")).toBe("hint-b hint-c hint-a");
    expect(button.getAttribute("aria-errormessage")).toBe("err-b err-a");
  });
});
