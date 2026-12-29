import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { NumberField } from "../NumberField";

test("a percent field steps by one percentage point", () => {
  const onValueChange = mock();
  render(
    <NumberField
      aria-label="share"
      format={{ style: "percent" }}
      defaultValue={0.25}
      onValueChange={onValueChange}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Increment" }));
  expect(onValueChange).toHaveBeenCalledWith(0.26);
});
