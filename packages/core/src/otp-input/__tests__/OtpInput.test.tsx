import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { OtpInput } from "..";

describe("OtpInput", () => {
  it("filters non-digits and reports change and completion", () => {
    const onValueChange = mock();
    const onComplete = mock();
    render(
      <OtpInput
        label="Verification code"
        length={4}
        onValueChange={onValueChange}
        onComplete={onComplete}
      />,
    );

    const input = screen.getByLabelText("Verification code") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "1a2b3" } });

    expect(onValueChange).toHaveBeenLastCalledWith("123");
    expect(input.value).toBe("123");
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "1234" } });
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenLastCalledWith("1234");
  });

  it("keeps a pasted code with separators instead of truncating it", () => {
    render(<OtpInput aria-label="Pasted code" length={6} />);

    const input = screen.getByLabelText("Pasted code") as HTMLInputElement;
    // A native maxLength would cut "123 456" at 6 raw characters, before the
    // spaces are stripped, silently dropping the last digit.
    expect(input.maxLength).toBe(-1);

    fireEvent.change(input, { target: { value: "123 456" } });
    expect(input.value).toBe("123456");
  });

  it("masks filled slots with bullets", () => {
    const { container } = render(<OtpInput aria-label="PIN" defaultValue="12" length={4} mask />);

    const input = screen.getByLabelText("PIN") as HTMLInputElement;
    expect(input.value).toBe("12");

    const slots = container.querySelectorAll(".shin-otp-input-slot");
    expect(slots.length).toBe(4);
    expect(slots[0]?.textContent).toBe("•");
    expect(slots[1]?.textContent).toBe("•");
    expect(slots[2]?.textContent).toBe("");
    expect(slots[0]?.getAttribute("data-filled")).toBe("true");
  });

  it("renders a controlled value across the slots and marks the active slot", () => {
    const { container } = render(<OtpInput aria-label="Code" value="42" length={4} />);

    const input = screen.getByLabelText("Code") as HTMLInputElement;
    expect(input.value).toBe("42");

    const slots = container.querySelectorAll(".shin-otp-input-slot");
    expect(slots[0]?.textContent).toBe("4");
    expect(slots[1]?.textContent).toBe("2");
    expect(slots[2]?.textContent).toBe("");

    fireEvent.focus(input);
    expect(slots[2]?.getAttribute("data-active")).toBe("true");

    fireEvent.blur(input);
    expect(slots[2]?.getAttribute("data-active")).toBeNull();
  });

  it("applies the variant skin to the digit tiles without an outer control box", () => {
    const { container } = render(<OtpInput aria-label="Code" variant="filled" />);
    const boxes = container.querySelector(".shin-otp-input-boxes");
    expect(boxes?.getAttribute("data-variant")).toBe("filled");
    expect(boxes?.className).not.toContain("shin-control");
  });

  it("wires disabled and error state to the label and description", () => {
    const { container } = render(
      <OtpInput label="Security code" error="Code is invalid" disabled length={4} />,
    );

    const input = screen.getByLabelText("Security code") as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    const error = screen.getByRole("alert");
    expect(input.getAttribute("aria-describedby")).toContain(error.id);

    const root = container.querySelector(".shin-otp-input-container");
    expect(root?.getAttribute("data-disabled")).toBe("true");
    expect(root?.getAttribute("data-invalid")).toBe("true");
  });

  it("tracks selectionStart for mid-code overwrite when editing an earlier box", () => {
    render(<OtpInput label="Code" defaultValue="1234" length={4} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    fireEvent.focus(input);
    input.setSelectionRange(1, 2);
    fireEvent.select(input);
    fireEvent.change(input, { target: { value: "1934" } });
    expect(input.value).toBe("1934");
  });

  it("replaces a full code when pasting a complete code", () => {
    render(<OtpInput label="Code" defaultValue="123456" length={6} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    fireEvent.paste(input, { clipboardData: { getData: () => "654321" } });
    expect(input.value).toBe("654321");
  });

  it("inserts pasted digits into an empty code and strips separators", () => {
    render(<OtpInput label="Code" length={6} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;

    fireEvent.paste(input, { clipboardData: { getData: () => "12" } });
    expect(input.value).toBe("12");

    fireEvent.change(input, { target: { value: "" } });
    fireEvent.paste(input, { clipboardData: { getData: () => "123-456" } });
    expect(input.value).toBe("123456");
  });

  it("inserts pasted digits at the caret position", () => {
    render(<OtpInput label="Code" defaultValue="1234" length={6} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    fireEvent.focus(input);
    input.setSelectionRange(2, 2);
    fireEvent.paste(input, { clipboardData: { getData: () => "9" } });
    expect(input.value).toBe("12934");
  });

  it("wires description and keeps helperText as an alias with error precedence", () => {
    const { rerender } = render(
      <OtpInput label="Code" description="Six digits" helperText="Legacy hint" length={6} />,
    );
    const input = screen.getByLabelText("Code");
    const description = screen.getByText("Six digits");
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
    expect(screen.queryByText("Legacy hint")).toBeNull();

    rerender(<OtpInput label="Code" helperText="Legacy hint" length={6} />);
    expect(input.getAttribute("aria-describedby")).toContain(screen.getByText("Legacy hint").id);

    rerender(<OtpInput label="Code" description="Six digits" error="Invalid code" length={6} />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Invalid code");
    expect(input.getAttribute("aria-describedby")).toBe(error.id);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByText("Six digits")).toBeNull();
  });

  it("blocks paste when readOnly and restores defaultValue on form reset", () => {
    const onValueChange = mock();
    const { container } = render(
      <form>
        <OtpInput
          label="ReadOnly Code"
          readOnly
          defaultValue="1234"
          length={4}
          onValueChange={onValueChange}
        />
        <OtpInput label="Editable Code" defaultValue="5678" length={4} />
      </form>,
    );
    const ro = screen.getByLabelText("ReadOnly Code") as HTMLInputElement;
    fireEvent.paste(ro, { clipboardData: { getData: () => "9999" } });
    expect(ro.value).toBe("1234");
    expect(onValueChange).not.toHaveBeenCalled();

    const editable = screen.getByLabelText("Editable Code") as HTMLInputElement;
    fireEvent.change(editable, { target: { value: "0000" } });
    expect(editable.value).toBe("0000");
    fireEvent.reset(container.querySelector("form")!);
    expect(editable.value).toBe("5678");
  });
});
