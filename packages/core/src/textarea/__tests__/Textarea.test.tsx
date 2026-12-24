import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Textarea } from "../Textarea";

describe("Textarea (RSC Form Input Primitive)", () => {
  it("renders with label, placeholder, and defaultValue", () => {
    render(
      <Textarea
        label="Feedback"
        placeholder="Enter your message..."
        defaultValue="Initial message"
      />,
    );

    const textarea = screen.getByPlaceholderText("Enter your message...") as HTMLTextAreaElement;
    expect(textarea).toBeDefined();
    expect(textarea.value).toBe("Initial message");
    expect(screen.getByText("Feedback")).toBeDefined();
  });

  it("uses the shared form-control surface for every variant", () => {
    const { container } = render(<Textarea label="Bio" variant="flush" />);
    const wrapper = container.querySelector(".shin-textarea-wrapper");
    expect(wrapper?.className).toContain("shin-control");
    expect(wrapper?.getAttribute("data-variant")).toBe("flush");
  });

  it("applies autoresize class when autoResize is enabled", () => {
    render(<Textarea autoResize data-testid="autoresize-ta" />);
    const textarea = screen.getByTestId("autoresize-ta");
    expect(textarea.className).toContain("shin-textarea-autoresize");
  });

  it("displays character count and error state accurately", () => {
    const { container } = render(
      <Textarea value="Hello" readOnly maxLength={100} showCount error="Invalid content" />,
    );

    expect(screen.getByText("5 / 100")).toBeDefined();
    expect(screen.getByRole("alert").textContent).toBe("Invalid content");
    expect(container.querySelector(".shin-textarea-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("shows the max length instead of a live count when uncontrolled", () => {
    render(<Textarea defaultValue="Hello" maxLength={100} showCount />);
    expect(screen.getByText("Max 100 characters")).toBeDefined();
    expect(screen.queryByText("5 / 100")).toBeNull();
  });
});
