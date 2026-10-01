import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { VisuallyHidden } from "../index";

describe("<VisuallyHidden /> Component", () => {
  it("renders a sr-only span with live-region semantics", () => {
    const { container } = render(
      <VisuallyHidden live="polite" atomic>
        Selected 3 shapes
      </VisuallyHidden>,
    );
    const node = container.firstElementChild as HTMLSpanElement;

    expect(node.tagName).toBe("SPAN");
    expect(node.classList.contains("shin-sr-text")).toBe(true);
    expect(node.getAttribute("aria-live")).toBe("polite");
    expect(node.getAttribute("aria-atomic")).toBe("true");
    expect(node.textContent).toBe("Selected 3 shapes");
  });

  it("supports a polymorphic tag and leaves live-region props opt-in", () => {
    const { container } = render(<VisuallyHidden as="div">Hidden</VisuallyHidden>);
    const node = container.firstElementChild as HTMLDivElement;

    expect(node.tagName).toBe("DIV");
    expect(node.getAttribute("aria-live")).toBeNull();
    expect(node.getAttribute("aria-atomic")).toBeNull();
  });
});
