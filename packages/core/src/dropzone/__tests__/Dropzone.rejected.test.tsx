import { expect, test } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { Dropzone } from "../Dropzone";

test("a rejected drop keeps the files already attached", () => {
  const { container } = render(<Dropzone name="f" accept=".txt" />);
  const input = container.querySelector("input")!;
  let value = "kept";
  Object.defineProperty(input, "value", {
    get: () => value,
    set: (next: string) => {
      value = next;
    },
    configurable: true,
  });
  fireEvent.drop(container.firstElementChild!, {
    dataTransfer: { files: [new File(["x"], "a.png")] },
  });
  expect(value).toBe("kept");
});
