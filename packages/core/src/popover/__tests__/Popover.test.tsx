import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "..";

describe("Popover (Anchored Floating Primitive + useDismiss)", () => {
  test("toggles popover open/close state when clicking trigger", async () => {
    render(
      <Popover>
        <PopoverTrigger>Toggle Popover</PopoverTrigger>
        <PopoverContent aria-label="Popover">Popover Details</PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole("button", { name: "Toggle Popover" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("data-state")).toBe("closed");
    expect(screen.queryByText("Popover Details")).toBeNull();

    // Click to open
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("data-state")).toBe("open");
    const content = screen.getByText("Popover Details");
    expect(content).toBeDefined();
    expect(content.getAttribute("data-state")).toBe("open");

    // Click again to close
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("data-state")).toBe("closed");
    await waitFor(() => expect(screen.queryByText("Popover Details")).toBeNull());
  });

  test("propagates density to portaled popover content", () => {
    render(
      <Popover density="ultra" defaultOpen>
        <PopoverTrigger>Density</PopoverTrigger>
        <PopoverContent aria-label="Density">Density content</PopoverContent>
      </Popover>,
    );
    expect(document.querySelector(".shin-popover-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  test("inherits wrapper density into portaled content when prop is omitted", () => {
    const { unmount } = render(
      <div data-density="compact">
        <Popover>
          <PopoverTrigger>Scoped</PopoverTrigger>
          <PopoverContent aria-label="Scoped">Scoped content</PopoverContent>
        </Popover>
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Scoped" }));
    expect(document.querySelector(".shin-popover-content")?.getAttribute("data-density")).toBe(
      "compact",
    );
    unmount();

    render(
      <Popover>
        <PopoverTrigger>Unscoped</PopoverTrigger>
        <PopoverContent aria-label="Unscoped">Unscoped content</PopoverContent>
      </Popover>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Unscoped" }));
    expect(
      document.querySelector(".shin-popover-content")?.getAttribute("data-density"),
    ).toBeNull();
  });

  test("explicit density overrides an ancestor wrapper", () => {
    render(
      <div data-density="compact">
        <Popover density="ultra">
          <PopoverTrigger>Override</PopoverTrigger>
          <PopoverContent aria-label="Override">Override content</PopoverContent>
        </Popover>
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Override" }));
    expect(document.querySelector(".shin-popover-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  test("synchronizes with controlled state", () => {
    const handleOpenChange = mock();
    const { rerender } = render(
      <Popover open={false} onOpenChange={handleOpenChange}>
        <PopoverTrigger>Controlled Trigger</PopoverTrigger>
        <PopoverContent aria-label="Popover">Controlled Content</PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole("button", { name: "Controlled Trigger" });
    expect(screen.queryByText("Controlled Content")).toBeNull();

    fireEvent.click(trigger);
    expect(handleOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <Popover open={true} onOpenChange={handleOpenChange}>
        <PopoverTrigger>Controlled Trigger</PopoverTrigger>
        <PopoverContent aria-label="Popover">Controlled Content</PopoverContent>
      </Popover>,
    );
    expect(screen.getByText("Controlled Content")).toBeDefined();
  });

  test("closes popover when pressing Escape", async () => {
    render(
      <Popover defaultOpen={true}>
        <PopoverTrigger>Escape Trigger</PopoverTrigger>
        <PopoverContent aria-label="Popover">Escape Content</PopoverContent>
      </Popover>,
    );

    expect(screen.getByText("Escape Content")).toBeDefined();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByText("Escape Content")).toBeNull());
  });

  test("closes popover on outside pointer click", async () => {
    render(
      <div>
        <div data-testid="outside-area">Outside</div>
        <Popover defaultOpen={true}>
          <PopoverTrigger>Trigger</PopoverTrigger>
          <PopoverContent aria-label="Popover">Content</PopoverContent>
        </Popover>
      </div>,
    );

    expect(screen.getByText("Content")).toBeDefined();
    const outside = screen.getByTestId("outside-area");
    fireEvent.pointerDown(outside);
    await waitFor(() => expect(screen.queryByText("Content")).toBeNull());
  });

  test("render (element form) uses an arbitrary element as the trigger", () => {
    render(
      <Popover>
        <PopoverTrigger
          render={<button type="button" data-testid="custom-trigger" className="my-btn" />}
        >
          Custom Trigger
        </PopoverTrigger>
        <PopoverContent aria-label="Popover">Custom Content</PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByTestId("custom-trigger");
    expect(trigger.textContent).toBe("Custom Trigger");
    expect(trigger.className).toContain("my-btn");
    expect(trigger.className).not.toContain("shin-button");
    expect(trigger.getAttribute("data-variant")).toBeNull();
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("data-state")).toBe("closed");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("data-state")).toBe("open");
    expect(screen.getByText("Custom Content")).toBeDefined();
  });

  test("render mode composes consumer onClick with the toggle", () => {
    const handleClick = mock();
    render(
      <Popover>
        <PopoverTrigger
          onClick={handleClick}
          render={<button type="button" data-testid="custom-trigger" />}
        >
          Trigger
        </PopoverTrigger>
        <PopoverContent aria-label="Popover">Content</PopoverContent>
      </Popover>,
    );

    fireEvent.click(screen.getByTestId("custom-trigger"));
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Content")).toBeDefined();
  });

  test("render (function form) receives merged trigger props", () => {
    const expandedStates: string[] = [];
    render(
      <Popover>
        <PopoverTrigger
          render={(props) => {
            expandedStates.push(String(props["aria-expanded"]));
            return (
              <button type="button" data-testid="fn-trigger" onClick={props.onClick}>
                Fn {props.children}
              </button>
            );
          }}
        >
          Trigger
        </PopoverTrigger>
        <PopoverContent aria-label="Popover">Fn Content</PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByTestId("fn-trigger");
    expect(expandedStates).toEqual(["false"]);
    expect(trigger.textContent).toBe("Fn Trigger");

    fireEvent.click(trigger);
    expect(screen.getByText("Fn Content")).toBeDefined();
    expect(expandedStates).toEqual(["false", "true"]);
  });
});

describe("Popover refs & focus", () => {
  test("merges a consumer ref with the internal surface ref and moves focus inside", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Popover defaultOpen={true}>
        <PopoverTrigger>Ref Trigger</PopoverTrigger>
        <PopoverContent aria-label="Details" ref={ref}>
          <button type="button">Inside action</button>
        </PopoverContent>
      </Popover>,
    );

    expect(ref.current).not.toBeNull();
    expect(ref.current?.contains(document.activeElement)).toBe(true);
  });

  test("keeps internal ids so aria-controls always resolves", () => {
    render(
      <Popover defaultOpen={true}>
        <PopoverTrigger>ID Trigger</PopoverTrigger>
        <PopoverContent aria-label="Details" id="consumer-id">
          Details
        </PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole("button", { name: "ID Trigger" });
    const content = screen.getByRole("dialog", { name: "Details" });
    expect(content.id).not.toBe("consumer-id");
    expect(trigger.getAttribute("aria-controls")).toBe(content.id);
  });
});

describe("Popover focus dismissal", () => {
  test("closes when focus moves outside the trigger and content", async () => {
    render(
      <div>
        <button type="button" data-testid="outside-focus">
          Outside
        </button>
        <Popover defaultOpen={true}>
          <PopoverTrigger>Focus Trigger</PopoverTrigger>
          <PopoverContent aria-label="Focus content">
            <button type="button">Inside</button>
          </PopoverContent>
        </Popover>
      </div>,
    );

    const outside = screen.getByTestId("outside-focus");
    fireEvent.focusIn(outside);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  test("closes and restores focus to trigger on Tab past last and Shift+Tab past first", async () => {
    render(
      <Popover defaultOpen={true}>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent aria-label="Tab content">
          <button type="button">First</button>
          <button type="button">Last</button>
        </PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole("button", { name: "Open Popover" });
    const last = screen.getByRole("button", { name: "Last" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    const first = screen.getByRole("button", { name: "First" });
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});
