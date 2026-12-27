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

  it("wires description to aria-describedby and keeps the count id after it", () => {
    render(
      <Textarea
        label="Bio"
        description="Tell us about yourself."
        maxLength={50}
        showCount
        value="Hi"
        onChange={() => {}}
      />,
    );
    const textarea = screen.getByLabelText("Bio");
    const description = screen.getByText("Tell us about yourself.");
    const count = screen.getByText("2 / 50");
    expect(textarea.getAttribute("aria-describedby")).toBe(`${description.id} ${count.id}`);
  });

  it("keeps helperText as an alias, prefers description, and lets error win", () => {
    const { rerender } = render(<Textarea label="Bio" helperText="Legacy hint" />);
    const textarea = screen.getByLabelText("Bio");
    expect(textarea.getAttribute("aria-describedby")).toContain(screen.getByText("Legacy hint").id);

    rerender(<Textarea label="Bio" description="Canonical hint" helperText="Legacy hint" />);
    expect(screen.getByText("Canonical hint")).toBeDefined();
    expect(screen.queryByText("Legacy hint")).toBeNull();

    rerender(<Textarea label="Bio" description="Canonical hint" error="Too short" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Too short");
    expect(screen.queryByText("Canonical hint")).toBeNull();
    expect(textarea.getAttribute("aria-describedby")).toBe(error.id);
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
  });
});
