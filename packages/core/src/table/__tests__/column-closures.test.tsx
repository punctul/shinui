import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { DataTable } from "../DataTable";

const data = [{ id: 1, price: 10 }];
const columns = (currency: string) => [
  {
    id: "price",
    header: () => `Price (${currency})`,
    accessorKey: "price" as const,
    cell: () => `${currency} 10`,
  },
];

test("cell and header closures update on rerender", () => {
  const { rerender } = render(<DataTable data={data} columns={columns("USD")} />);
  rerender(<DataTable data={data} columns={columns("EUR")} />);
  expect(screen.getByText("EUR 10")).toBeDefined();
  expect(screen.getByText("Price (EUR)")).toBeDefined();
});
