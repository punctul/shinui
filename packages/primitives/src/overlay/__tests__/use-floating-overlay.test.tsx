import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { useFloatingOverlay } from "..";

function Fixture({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
  });

  return (
    <>
      <button ref={triggerRef} type="button">
        trigger
      </button>
      {present && (
        <div ref={surfaceRef} data-testid="content" data-state={state}>
          content
        </div>
      )}
    </>
  );
}

describe("useFloatingOverlay", () => {
  test("renders the surface while open and reports the open state", () => {
    const { getByTestId } = render(<Fixture open onOpenChange={() => {}} />);
    expect(getByTestId("content").getAttribute("data-state")).toBe("open");
  });

  test("Escape dismisses via onOpenChange(false) and restores focus", () => {
    const onOpenChange = mock();
    const { container } = render(<Fixture open onOpenChange={onOpenChange} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(document.activeElement).toBe(container.querySelector("button"));
  });

  test("outside pointerdown dismisses", () => {
    const onOpenChange = mock();
    render(<Fixture open onOpenChange={onOpenChange} />);

    const outside = document.createElement("button");
    document.body.appendChild(outside);
    fireEvent.pointerDown(outside);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    document.body.removeChild(outside);
  });

  test("pointerdown inside the surface does not dismiss", () => {
    const onOpenChange = mock();
    const { getByTestId } = render(<Fixture open onOpenChange={onOpenChange} />);

    fireEvent.pointerDown(getByTestId("content"));

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
