import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { NumberField } from "../NumberField";

const CASES = [
  { value: 1200, format: { notation: "compact" }, locale: "en-US", shown: "1200" },
  { value: 1.23456, format: undefined, locale: "en-US", shown: "1.23456" },
  {
    value: 1234.5,
    format: { style: "currency", currency: "AED" },
    locale: "ar-AE",
    shown: "1234.5",
  },
  { value: 1 / 3, format: { style: "percent" }, locale: "en-US", shown: "33.3333333333333" },
] as const;

describe("NumberField editing text", () => {
  for (const { value, format, locale, shown } of CASES) {
    test(`keeps ${value} (${locale}) when tabbed through`, () => {
      const onValueChange = mock();
      render(
        <NumberField
          aria-label="Amount"
          defaultValue={value}
          format={format}
          locale={locale}
          onValueChange={onValueChange}
        />,
      );
      const input = screen.getByRole("spinbutton") as HTMLInputElement;
      fireEvent.focus(input);
      expect(input.value).toBe(shown);
      fireEvent.keyDown(input, { key: "Enter" });
      fireEvent.blur(input);
      expect(onValueChange).not.toHaveBeenCalled();
    });
  }

  test("reads an edited compact value", () => {
    const onValueChange = mock();
    render(
      <NumberField
        aria-label="Amount"
        defaultValue={1200}
        format={{ notation: "compact" }}
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("spinbutton") as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1500" } });
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(1500);
    expect(input.value).toBe("1.5K");
  });
});
