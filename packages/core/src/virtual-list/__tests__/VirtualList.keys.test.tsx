import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { VirtualList } from "../VirtualList";

test("row state follows its item when the data is reordered", () => {
  const list = (data: string[]) => (
    <VirtualList data={data} itemHeight={20} getKey={(item) => item}>
      {(item) => <input type="checkbox" aria-label={item} />}
    </VirtualList>
  );
  const { rerender } = render(list(["a", "b"]));
  fireEvent.click(screen.getByRole("checkbox", { name: "a" }));
  rerender(list(["b", "a"]));
  expect((screen.getByRole("checkbox", { name: "a" }) as HTMLInputElement).checked).toBe(true);
  expect((screen.getByRole("checkbox", { name: "b" }) as HTMLInputElement).checked).toBe(false);
});
