import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { InputInteractive } from "../interactive";

describe("InputInteractive (Client Component)", () => {
  test("shows the clear button only when clearable, editable, and non-empty", () => {
    const { rerender } = render(<InputInteractive label="Name" value="Ada" clearable />);
    expect(screen.getByRole("button", { name: "Clear input" })).toBeDefined();

    rerender(<InputInteractive label="Name" value="" clearable />);
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();

    rerender(<InputInteractive label="Name" value="Ada" clearable disabled />);
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();

    rerender(<InputInteractive label="Name" value="Ada" clearable readOnly />);
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();

    rerender(<InputInteractive label="Name" value="Ada" />);
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();
  });

  test("clears an uncontrolled value, calls onClear, and returns focus to the input", () => {
    const onClear = mock(() => {});
    const onChange = mock(() => {});
    const ref = createRef<HTMLInputElement>();
    render(
      <InputInteractive
        ref={ref}
        label="Name"
        defaultValue="Ada"
        clearable
        onClear={onClear}
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Name") as HTMLInputElement;
    expect(ref.current).toBe(input);
    expect(input.value).toBe("Ada");

    const clear = screen.getByRole("button", { name: "Clear input" });
    clear.focus();
    fireEvent.click(clear);

    expect(input.value).toBe("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();
  });

  test("calls onClear in controlled mode without faking a value change", () => {
    const onClear = mock(() => {});
    const onChange = mock(() => {});
    render(
      <InputInteractive label="Name" value="Ada" clearable onClear={onClear} onChange={onChange} />,
    );

    const input = screen.getByLabelText("Name") as HTMLInputElement;
    fireEvent.click(screen.getByRole("button", { name: "Clear input" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("Ada");
    expect(screen.getByRole("button", { name: "Clear input" })).toBeDefined();
  });

  test("reports controlled changes through onChange so the caller can update value", () => {
    function ControlledInput() {
      const [value, setValue] = useState("Ada");
      return (
        <InputInteractive
          label="Name"
          value={value}
          clearable
          onChange={(event) => setValue(event.target.value)}
          onClear={() => setValue("")}
        />
      );
    }

    render(<ControlledInput />);
    const input = screen.getByLabelText("Name") as HTMLInputElement;
    expect(input.value).toBe("Ada");

    fireEvent.change(input, { target: { value: "Grace" } });
    expect(input.value).toBe("Grace");

    fireEvent.click(screen.getByRole("button", { name: "Clear input" }));
    expect(input.value).toBe("");
  });

  test("updates uncontrolled value and forwards onChange", () => {
    const onChange = mock(() => {});
    render(<InputInteractive label="Name" defaultValue="Ada" clearable onChange={onChange} />);

    const input = screen.getByLabelText("Name") as HTMLInputElement;
    input.focus();
    fireEvent.change(input, { target: { value: "Grace" } });

    expect(input.value).toBe("Grace");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
  });

  test("restores defaultValue on form reset and hides the clear button when reset is empty", () => {
    const { unmount } = render(
      <form data-testid="default-form">
        <InputInteractive label="Name" defaultValue="Ada" clearable />
      </form>,
    );

    const input = screen.getByLabelText("Name") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Grace" } });
    expect(input.value).toBe("Grace");
    expect(screen.getByRole("button", { name: "Clear input" })).toBeDefined();

    fireEvent.reset(screen.getByTestId("default-form"));
    expect(input.value).toBe("Ada");
    expect(screen.getByRole("button", { name: "Clear input" })).toBeDefined();
    unmount();

    render(
      <form data-testid="empty-form">
        <InputInteractive label="Name" clearable />
      </form>,
    );
    const emptyInput = screen.getByLabelText("Name") as HTMLInputElement;
    fireEvent.change(emptyInput, { target: { value: "Grace" } });
    expect(screen.getByRole("button", { name: "Clear input" })).toBeDefined();

    fireEvent.reset(screen.getByTestId("empty-form"));
    expect(emptyInput.value).toBe("");
    expect(screen.queryByRole("button", { name: "Clear input" })).toBeNull();
  });

  test("toggles password visibility with accessible labels and keeps form attributes", () => {
    render(
      <InputInteractive
        label="Password"
        name="password"
        autoComplete="current-password"
        type="password"
        revealPassword
        showPasswordLabel="Reveal password"
        hidePasswordLabel="Conceal password"
      />,
    );

    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");
    expect(input.name).toBe("password");
    expect(input.autocomplete).toBe("current-password");

    const reveal = screen.getByRole("button", { name: "Reveal password" });
    expect(reveal.getAttribute("aria-pressed")).toBe("false");
    expect(reveal.getAttribute("title")).toBe("Reveal password");

    fireEvent.click(reveal);
    expect(input.type).toBe("text");
    expect(input.name).toBe("password");
    expect(input.autocomplete).toBe("current-password");

    const hide = screen.getByRole("button", { name: "Conceal password" });
    expect(hide.getAttribute("aria-pressed")).toBe("true");
    expect(hide.getAttribute("title")).toBe("Conceal password");

    fireEvent.click(hide);
    expect(input.type).toBe("password");
    expect(screen.getByRole("button", { name: "Reveal password" })).toBeDefined();
  });

  test("hides the reveal toggle for non-password fields, when disabled, or when disabled by prop", () => {
    const { rerender } = render(<InputInteractive label="Name" type="text" revealPassword />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<InputInteractive label="Name" type="password" />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <InputInteractive
        label="Password"
        type="password"
        defaultValue="secret"
        revealPassword
        clearable
        disabled
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("composes startSlot/endSlot precedence with action buttons in the right slot", () => {
    const { container } = render(
      <InputInteractive
        label="Password"
        type="password"
        defaultValue="secret"
        clearable
        clearLabel="Remove password"
        revealPassword
        startSlot={<span data-testid="start-slot">S</span>}
        endSlot={<span data-testid="end-slot">E</span>}
        leftSlot={<span data-testid="legacy-start">L</span>}
        rightSlot={<span data-testid="legacy-end">R</span>}
      />,
    );

    expect(screen.getByTestId("start-slot")).toBeDefined();
    expect(screen.getByTestId("end-slot")).toBeDefined();
    expect(screen.queryByTestId("legacy-start")).toBeNull();
    expect(screen.queryByTestId("legacy-end")).toBeNull();

    const clear = screen.getByRole("button", { name: "Remove password" });
    const reveal = screen.getByRole("button", { name: "Show password" });
    expect(clear.getAttribute("type")).toBe("button");
    expect(reveal.getAttribute("type")).toBe("button");

    const rightSlot = container.querySelector(".shin-input-slot-right");
    const actions = rightSlot?.querySelector(".shin-input-actions");
    expect(rightSlot).not.toBeNull();
    expect(actions?.contains(clear)).toBe(true);
    expect(actions?.contains(reveal)).toBe(true);
    expect(rightSlot?.contains(screen.getByTestId("end-slot"))).toBe(true);
  });

  test("passes through the end slot without an actions wrapper when no actions are shown", () => {
    const { container } = render(
      <InputInteractive label="Name" endSlot={<span data-testid="end-slot">E</span>} />,
    );

    expect(screen.getByTestId("end-slot")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector(".shin-input-actions")).toBeNull();
  });
});
