import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FormEvent } from "react";
import { Button } from "../../button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../HoverCard";

describe("HoverCard (Rich Hover Preview)", () => {
  it("shows the card while open and links it via aria-describedby", () => {
    render(
      <HoverCard open>
        <HoverCardTrigger>Button API</HoverCardTrigger>
        <HoverCardContent>Mini preview of the component.</HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByText("Button API");
    expect(trigger.getAttribute("aria-describedby")).toBeDefined();
    expect(screen.getByText("Mini preview of the component.")).toBeDefined();
  });

  it("uses a custom content id and a non-submitting default trigger", () => {
    render(
      <HoverCard open contentId="hover-preview">
        <HoverCardTrigger>Trigger</HoverCardTrigger>
        <HoverCardContent>Preview</HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByText("Trigger");
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.getAttribute("aria-describedby")).toBe("hover-preview");
    expect(screen.getByText("Preview").getAttribute("id")).toBe("hover-preview");
  });

  it("preserves a consumer aria-describedby on the trigger", () => {
    render(
      <HoverCard open>
        <HoverCardTrigger aria-describedby="field-hint">Trigger</HoverCardTrigger>
        <HoverCardContent>Preview</HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByText("Trigger");
    const describedBy = trigger.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toContain("field-hint");
    expect(describedBy).toContain(screen.getByText("Preview").id);
  });

  it("does not submit a form when render is an explicit button", () => {
    const onSubmit = mock((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <HoverCard>
          {/* biome-ignore lint/a11y/useButtonType: verifies HoverCard injects the safe type */}
          <HoverCardTrigger render={<button>Hover me</button>} />
          <HoverCardContent>Preview</HoverCardContent>
        </HoverCard>
      </form>,
    );

    const trigger = screen.getByText("Hover me");
    expect(trigger.getAttribute("type")).toBe("button");
    fireEvent.click(trigger);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("unmounts the card when closed", () => {
    render(
      <HoverCard open={false}>
        <HoverCardTrigger>Trigger</HoverCardTrigger>
        <HoverCardContent>Preview</HoverCardContent>
      </HoverCard>,
    );
    expect(screen.queryByText("Preview")).toBeNull();
  });

  it("render element owns its skin when reusing Button", () => {
    render(
      <HoverCard>
        <HoverCardTrigger
          className="caller"
          render={
            <Button variant="outline" className="own">
              Preview
            </Button>
          }
        />
        <HoverCardContent>Preview content</HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "Preview" });
    expect(trigger.className).toContain("shin-button");
    expect(trigger.className).not.toContain("shin-hover-card-trigger");
    expect(trigger.className).toContain("own");
    expect(trigger.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);
  });

  it("opens instantly on keyboard focus", () => {
    render(
      <HoverCard>
        <HoverCardTrigger render={<a href="/docs/components/button" data-testid="link" />}>
          Button
        </HoverCardTrigger>
        <HoverCardContent>Preview content</HoverCardContent>
      </HoverCard>,
    );

    const link = screen.getByTestId("link");
    fireEvent.focus(link);
    expect(link.getAttribute("aria-describedby")).toBeDefined();
    expect(screen.getByText("Preview content")).toBeDefined();
  });

  it("renders arrow when showArrow is enabled and ignores mouse focus flash", () => {
    render(
      <HoverCard>
        <HoverCardTrigger>Hover button</HoverCardTrigger>
        <HoverCardContent showArrow>Arrow preview</HoverCardContent>
      </HoverCard>,
    );

    const trigger = screen.getByRole("button", { name: "Hover button" });
    fireEvent.pointerDown(trigger, { pointerType: "mouse" });
    fireEvent.focus(trigger);
    expect(screen.queryByText("Arrow preview")).toBeNull();

    fireEvent.blur(trigger);
    fireEvent.focus(trigger);
    expect(screen.getByText("Arrow preview")).toBeDefined();
    expect(document.querySelector(".shin-hover-card-arrow")).not.toBeNull();
  });

  it("opens synchronously when delayDuration is 0 and closes on outside focusin", async () => {
    render(
      <div>
        <HoverCard delayDuration={0}>
          <HoverCardTrigger>Trigger</HoverCardTrigger>
          <HoverCardContent>Body</HoverCardContent>
        </HoverCard>
        <button type="button">Outside</button>
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Trigger" });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(screen.getByRole("tooltip").textContent).toBe("Body");

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.focusIn(outside);
    expect(screen.getByRole("tooltip").getAttribute("data-state")).toBe("closed");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("inherits wrapper density on portaled hover card content", () => {
    const { unmount } = render(
      <div data-density="compact">
        <HoverCard open>
          <HoverCardTrigger>Scoped</HoverCardTrigger>
          <HoverCardContent>Scoped preview</HoverCardContent>
        </HoverCard>
      </div>,
    );
    expect(screen.getByRole("tooltip").getAttribute("data-density")).toBe("compact");
    unmount();

    render(
      <HoverCard open>
        <HoverCardTrigger>Plain</HoverCardTrigger>
        <HoverCardContent>Plain preview</HoverCardContent>
      </HoverCard>,
    );
    expect(screen.getByRole("tooltip").getAttribute("data-density")).toBeNull();
  });
});
