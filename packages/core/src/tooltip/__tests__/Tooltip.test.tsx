import { describe, expect, it, mock } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Button } from "../../button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltip";

describe("Tooltip (Anchored Micro-Guidance Primitive)", () => {
  it("renders trigger and displays tooltip content when open is true", () => {
    render(
      <Tooltip open={true}>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Helpful info</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button");
    expect(trigger).toBeDefined();
    expect(trigger.getAttribute("aria-describedby")).toBeDefined();

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toBeDefined();
    expect(tooltip.textContent).toBe("Helpful info");
  });

  it("preserves a consumer aria-describedby on the trigger when closed and open", () => {
    const { rerender } = render(
      <Tooltip open={false}>
        <TooltipTrigger aria-describedby="field-hint">Hover me</TooltipTrigger>
        <TooltipContent>Helpful info</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button");
    expect(trigger.getAttribute("aria-describedby")).toBe("field-hint");

    rerender(
      <Tooltip open={true}>
        <TooltipTrigger aria-describedby="field-hint">Hover me</TooltipTrigger>
        <TooltipContent>Helpful info</TooltipContent>
      </Tooltip>,
    );

    const describedBy = trigger.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("field-hint");
    expect(describedBy).toContain(screen.getByRole("tooltip").id);
  });

  it("does not render tooltip content in DOM when open is false", () => {
    render(
      <Tooltip open={false}>
        <TooltipTrigger>Target</TooltipTrigger>
        <TooltipContent>Hidden info</TooltipContent>
      </Tooltip>,
    );

    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("calls onOpenChange on Escape press", () => {
    let openState = true;
    render(
      <Tooltip
        open={openState}
        onOpenChange={(open) => {
          openState = open;
        }}
      >
        <TooltipTrigger>Trigger</TooltipTrigger>
        <TooltipContent>Overlay</TooltipContent>
      </Tooltip>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(openState).toBe(false);
  });

  it("render (element form) uses an arbitrary element as the trigger", () => {
    render(
      <Tooltip open={true}>
        <TooltipTrigger render={<button type="button" data-testid="custom-trigger" />}>
          Hover me
        </TooltipTrigger>
        <TooltipContent>Helpful info</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByTestId("custom-trigger");
    expect(trigger.textContent).toBe("Hover me");
    expect(trigger.getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-describedby")).toBeDefined();
    expect(screen.getByRole("tooltip").textContent).toBe("Helpful info");
  });

  it("render element owns its skin when reusing Button", () => {
    render(
      <Tooltip>
        <TooltipTrigger
          className="caller"
          render={
            <Button variant="outline" className="own">
              Hover me
            </Button>
          }
        />
        <TooltipContent>Button tip</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Hover me" });
    expect(trigger.className).toContain("shin-button");
    expect(trigger.className).not.toContain("shin-tooltip-trigger");
    expect(trigger.className).toContain("own");
    expect(trigger.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);
  });

  it("does not inject type=button into a custom anchor component", () => {
    function CustomLink(props: { href: string; "data-testid": string }) {
      return <a {...props}>Documentation link</a>;
    }

    render(
      <Tooltip>
        <TooltipTrigger render={<CustomLink href="/docs" data-testid="custom-link" />} />
        <TooltipContent>Link tip</TooltipContent>
      </Tooltip>,
    );

    expect(screen.getByTestId("custom-link").getAttribute("type")).toBeNull();
  });

  it("render (function form) receives the merged trigger props", () => {
    render(
      <Tooltip open={true}>
        <TooltipTrigger
          render={(props) => (
            <button
              type="button"
              data-testid="fn-trigger"
              aria-describedby={props["aria-describedby"]}
            >
              {props.children}
            </button>
          )}
        >
          Fn trigger
        </TooltipTrigger>
        <TooltipContent>Fn info</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByTestId("fn-trigger");
    expect(trigger.textContent).toBe("Fn trigger");
    expect(trigger.getAttribute("aria-describedby")).toBeDefined();
  });

  it("renders arrow element when showArrow is enabled", () => {
    render(
      <Tooltip open={true}>
        <TooltipTrigger>Target</TooltipTrigger>
        <TooltipContent showArrow>With arrow</TooltipContent>
      </Tooltip>,
    );

    expect(document.querySelector(".shin-tooltip-arrow")).not.toBeNull();
  });

  it("suppresses focus-flash after mouse pointerdown while allowing keyboard focus", () => {
    render(
      <Tooltip>
        <TooltipTrigger>Click me</TooltipTrigger>
        <TooltipContent>Focus hint</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Click me" });
    fireEvent.pointerDown(trigger, { pointerType: "mouse" });
    fireEvent.focus(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.blur(trigger);
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip").textContent).toBe("Focus hint");
  });

  it("skips open delay on sibling tooltips within the warmup window", async () => {
    render(
      <>
        <Tooltip delayDuration={180}>
          <TooltipTrigger>First</TooltipTrigger>
          <TooltipContent>First tip</TooltipContent>
        </Tooltip>
        <Tooltip delayDuration={180}>
          <TooltipTrigger>Second</TooltipTrigger>
          <TooltipContent>Second tip</TooltipContent>
        </Tooltip>
      </>,
    );

    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });

    fireEvent.focus(first);
    expect(screen.getByText("First tip")).toBeDefined();

    fireEvent.pointerLeave(first);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 130));
    });

    // Hovering second within the 300ms warmup opens it immediately without waiting 180ms.
    fireEvent.pointerEnter(second, { pointerType: "mouse" });
    expect(screen.getByText("Second tip")).toBeDefined();
  });

  it("composes consumer onFocus and onBlur on TooltipContent", () => {
    let focuses = 0;
    let blurs = 0;
    render(
      <Tooltip open={true}>
        <TooltipTrigger>Target</TooltipTrigger>
        <TooltipContent
          onFocus={() => {
            focuses += 1;
          }}
          onBlur={() => {
            blurs += 1;
          }}
        >
          Tip
        </TooltipContent>
      </Tooltip>,
    );

    const tooltip = screen.getByRole("tooltip");
    fireEvent.focus(tooltip);
    expect(focuses).toBe(1);
    fireEvent.blur(tooltip);
    expect(blurs).toBe(1);
  });

  it("opens synchronously when delayDuration is 0", () => {
    render(
      <Tooltip delayDuration={0}>
        <TooltipTrigger>Instant</TooltipTrigger>
        <TooltipContent>Now</TooltipContent>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Instant" });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(screen.getByRole("tooltip").textContent).toBe("Now");
  });

  it("inherits wrapper density on portaled tooltip content", () => {
    const { unmount } = render(
      <div data-density="compact">
        <Tooltip open>
          <TooltipTrigger>Scoped</TooltipTrigger>
          <TooltipContent>Scoped tip</TooltipContent>
        </Tooltip>
      </div>,
    );
    expect(screen.getByRole("tooltip").getAttribute("data-density")).toBe("compact");
    unmount();

    render(
      <Tooltip open>
        <TooltipTrigger>Plain</TooltipTrigger>
        <TooltipContent>Plain tip</TooltipContent>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip").getAttribute("data-density")).toBeNull();
  });

  it("closes a previously open controlled tooltip when another controlled tooltip opens", () => {
    const onFirstOpenChange = mock();
    const { rerender } = render(
      <>
        <Tooltip open onOpenChange={onFirstOpenChange}>
          <TooltipTrigger>First</TooltipTrigger>
          <TooltipContent>First tip</TooltipContent>
        </Tooltip>
        <Tooltip open={false} onOpenChange={() => {}}>
          <TooltipTrigger>Second</TooltipTrigger>
          <TooltipContent>Second tip</TooltipContent>
        </Tooltip>
      </>,
    );

    rerender(
      <>
        <Tooltip open onOpenChange={onFirstOpenChange}>
          <TooltipTrigger>First</TooltipTrigger>
          <TooltipContent>First tip</TooltipContent>
        </Tooltip>
        <Tooltip open onOpenChange={() => {}}>
          <TooltipTrigger>Second</TooltipTrigger>
          <TooltipContent>Second tip</TooltipContent>
        </Tooltip>
      </>,
    );

    expect(onFirstOpenChange).toHaveBeenCalledWith(false);
  });
});
