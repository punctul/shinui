import { describe, expect, it } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { SplitPanes } from "../SplitPanes";

describe("SplitPanes (Two-Pane Resizable Split)", () => {
  it("renders both panes and an accessible separator", () => {
    render(
      <SplitPanes
        handleLabel="Resize inspector"
        first={<div>preview</div>}
        second={<div>inspector</div>}
      />,
    );

    expect(screen.getByText("preview")).toBeDefined();
    expect(screen.getByText("inspector")).toBeDefined();

    const handle = screen.getByRole("separator", { name: "Resize inspector" });
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");
    expect(Number(handle.getAttribute("aria-valuemin"))).toBe(120);
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(340);
    // An unmeasured container falls back to the initial size, never
    // Number.MAX_SAFE_INTEGER.
    expect(Number(handle.getAttribute("aria-valuemax"))).toBe(340);
    expect(handle.getAttribute("aria-controls")?.split(" ").length).toBe(2);
  });

  it("resizes via keyboard arrows and clamps to minSize", () => {
    render(
      <SplitPanes
        defaultSize={200}
        minSize={120}
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const handle = screen.getByRole("separator", { name: "Resize" });

    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(184);

    for (let index = 0; index < 10; index += 1) {
      fireEvent.keyDown(handle, { key: "ArrowLeft" });
    }
    expect(Number(handle.getAttribute("aria-valuenow"))).toBe(120);

    fireEvent.keyDown(handle, { key: "End" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(120);
  });

  it("reports committed sizes through onResize", () => {
    let latest: number | undefined;
    render(
      <SplitPanes
        defaultSize={300}
        minSize={120}
        handleLabel="Resize"
        onResize={(size) => {
          latest = size;
        }}
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    fireEvent.keyDown(screen.getByRole("separator", { name: "Resize" }), { key: "ArrowLeft" });
    expect(latest).toBe(284);
  });

  it("stacks vertically on request", () => {
    render(
      <SplitPanes
        orientation="vertical"
        handleLabel="Resize"
        first={<div>top</div>}
        second={<div>bottom</div>}
      />,
    );
    expect(screen.getByRole("separator", { name: "Resize" }).getAttribute("aria-orientation")).toBe(
      "horizontal",
    );
  });

  it("marks the container data-dragging during a pointer drag and clears it on release", () => {
    const { container } = render(
      <SplitPanes
        defaultSize={300}
        maxSize={1000}
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const panes = container.querySelector(".shin-split-panes") as HTMLElement;
    const handle = screen.getByRole("separator", { name: "Resize" });

    expect(panes.getAttribute("data-dragging")).toBeNull();

    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 100 });
    expect(panes.getAttribute("data-dragging")).toBe("true");

    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 140 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 140 });
    expect(panes.getAttribute("data-dragging")).toBeNull();
    // Delta +40 moves and commits the first pane.
    expect(handle.getAttribute("aria-valuenow")).toBe("340");
  });

  it("aborts the drag on pointercancel and ignores stray pointer moves", async () => {
    const { container } = render(
      <SplitPanes
        defaultSize={300}
        maxSize={1000}
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const panes = container.querySelector(".shin-split-panes") as HTMLElement;
    const handle = screen.getByRole("separator", { name: "Resize" });
    panes.getBoundingClientRect = () =>
      ({ width: 800, height: 400, top: 0, left: 0, right: 800, bottom: 400 }) as DOMRect;

    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 120 });
    // Pointer moves are rAF-coalesced; wait for the scheduled frame inside act
    // so React flushes the size update before the assertion.
    await act(async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
    expect(handle.getAttribute("aria-valuenow")).toBe("320");

    fireEvent.pointerCancel(handle, { pointerId: 1, clientX: 120 });
    expect(panes.getAttribute("data-dragging")).toBeNull();

    // A leftover pointer move after cancel must not keep resizing.
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 250 });
    expect(handle.getAttribute("aria-valuenow")).toBe("320");
  });

  it("resizes the second pane with reverse arrow direction", () => {
    render(
      <SplitPanes
        defaultSize={200}
        resizePane="second"
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const handle = screen.getByRole("separator", { name: "Resize" });
    expect(handle.getAttribute("aria-valuenow")).toBe("200");
    expect(handle.closest("[data-resize-pane]")?.getAttribute("data-resize-pane")).toBe("second");

    // For the second pane, ArrowLeft grows it.
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(handle.getAttribute("aria-valuenow")).toBe("216");
  });

  it("supports a controlled size", () => {
    const { rerender } = render(
      <SplitPanes
        size={260}
        resizePane="second"
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    expect(screen.getByRole("separator", { name: "Resize" }).getAttribute("aria-valuenow")).toBe(
      "260",
    );

    rerender(
      <SplitPanes
        size={300}
        resizePane="second"
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const handle = screen.getByRole("separator", { name: "Resize" });
    expect(handle.getAttribute("aria-valuenow")).toBe("300");

    // Without onSizeChange the parent owns the value; keyboard resize cannot mutate it.
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(handle.getAttribute("aria-valuenow")).toBe("300");
  });

  it("tracks pointerId and ignores overlapping or stray pointers", () => {
    render(
      <SplitPanes
        defaultSize={300}
        maxSize={1000}
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );
    const panes = screen
      .getByRole("separator", { name: "Resize" })
      .closest(".shin-split-panes") as HTMLElement;
    const handle = screen.getByRole("separator", { name: "Resize" });

    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 100 });
    expect(panes.getAttribute("data-dragging")).toBe("true");

    fireEvent.pointerDown(handle, { pointerId: 2, button: 0, clientX: 0 });
    fireEvent.pointerMove(handle, { pointerId: 2, clientX: 400 });
    fireEvent.pointerUp(handle, { pointerId: 2, clientX: 400 });
    expect(panes.getAttribute("data-dragging")).toBe("true");
    expect(handle.getAttribute("aria-valuenow")).toBe("300");

    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 140 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 140 });
    expect(panes.getAttribute("data-dragging")).toBeNull();
    expect(handle.getAttribute("aria-valuenow")).toBe("340");
  });

  it("ignores non-primary pointer buttons", () => {
    render(<SplitPanes handleLabel="Resize" first={<div>first</div>} second={<div>second</div>} />);
    const handle = screen.getByRole("separator", { name: "Resize" });

    fireEvent.pointerDown(handle, { pointerId: 1, button: 2, clientX: 100 });
    expect(handle.closest(".shin-split-panes")?.getAttribute("data-dragging")).toBeNull();
  });

  it("exposes --shin-split-size and data-stack-below for CSS-first responsive stacking", () => {
    const { container } = render(
      <SplitPanes
        defaultSize={320}
        resizePane="second"
        stackBelow="lg"
        handleLabel="Resize"
        first={<div>first</div>}
        second={<div>second</div>}
      />,
    );

    const panes = container.querySelector(".shin-split-panes") as HTMLElement;
    expect(panes.getAttribute("data-stack-below")).toBe("lg");
    expect(panes.style.getPropertyValue("--shin-split-size")).toBe("320px");
    expect(panes.children[0]?.getAttribute("data-resized")).toBeNull();
    expect(panes.children[2]?.getAttribute("data-resized")).toBe("true");
  });
});
