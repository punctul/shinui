import { describe, expect, mock, test } from "bun:test";
import { useForm } from "@punctul/primitives/form";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Combobox, ComboboxTrigger } from "../../combobox";
import { DatePicker } from "../../date-picker";
import { DateTimePicker } from "../../date-time-picker";
import { NumberField } from "../../number-field";
import { Select, SelectTrigger, SelectValue } from "../../select";
import { Form } from "..";

describe("Form with required pickers", () => {
  test("blocks submit while required hidden-input controls are empty", async () => {
    const onSubmit = mock();
    const { container } = render(
      <Form onSubmit={onSubmit}>
        <Select name="plan" required>
          <SelectTrigger>
            <SelectValue placeholder="Plan" />
          </SelectTrigger>
        </Select>
        <DatePicker name="start" required />
        <DateTimePicker name="meeting" required />
        <Combobox name="tags" multiple required />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(container.querySelectorAll("[data-shin-required]").length).toBe(4);
  });

  test("keys editable DatePicker required error under name without polluting _form", async () => {
    const onSubmit = mock();
    render(
      <Form onSubmit={onSubmit} noValidate>
        <DatePicker name="due" editable required />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(onSubmit).not.toHaveBeenCalled();
    const input = document.querySelector<HTMLInputElement>(
      'input[type="text"][data-shin-name="due"]',
    );
    expect(input).not.toBeNull();
    expect(document.activeElement).toBe(input);
  });

  test("blocks required RangeDatePicker when only start date is selected", async () => {
    const onSubmit = mock();
    render(
      <Form onSubmit={onSubmit}>
        <DatePicker
          name="period"
          mode="range"
          required
          defaultValue={{ from: new Date(2026, 0, 15) }}
        />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("focuses standalone Select, NumberField, and multi Combobox on error", async () => {
    const { unmount } = render(
      <Form onSubmit={mock()}>
        <button type="button">toolbar</button>
        <Select name="plan" label="Plan" required>
          <SelectTrigger>
            <SelectValue placeholder="Plan" />
          </SelectTrigger>
        </Select>
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    unmount();

    const { unmount: unmountNumber } = render(
      <Form noValidate onSubmit={mock()}>
        <NumberField name="price" label="Price" required />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(document.activeElement).toBe(screen.getByRole("spinbutton"));
    unmountNumber();

    const { unmount: unmountCombobox } = render(
      <Form onSubmit={mock()}>
        <Combobox name="tags" multiple required>
          <ComboboxTrigger />
        </Combobox>
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    unmountCombobox();

    function UseFormDemo() {
      const form = useForm();
      return (
        <Form form={form} onSubmit={mock()}>
          <Select name="role" label="Role" required>
            <SelectTrigger>
              <SelectValue placeholder="Role" />
            </SelectTrigger>
          </Select>
          <button type="submit">go</button>
        </Form>
      );
    }
    render(<UseFormDemo />);
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  test("allows submit once required pickers are filled", async () => {
    const onSubmit = mock();
    render(
      <Form onSubmit={onSubmit}>
        <Select name="plan" required defaultValue="pro">
          <SelectTrigger>
            <SelectValue placeholder="Plan" />
          </SelectTrigger>
        </Select>
        <DatePicker name="start" required defaultValue={new Date(2026, 0, 15)} />
        <DateTimePicker name="meeting" required defaultValue={new Date(2026, 0, 15, 10, 30)} />
        <Combobox name="tags" multiple required defaultValue={["ui"]} />
        <button type="submit">go</button>
      </Form>,
    );
    await act(async () => fireEvent.click(screen.getByText("go")));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
