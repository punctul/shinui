import { afterEach, describe, expect, test } from "bun:test";
import { measureColumnFitWidth } from "../utils/fit-content";

const created: HTMLElement[] = [];

function buildTable(markup: string): HTMLTableElement {
  const table = document.createElement("table");
  document.body.append(table);
  table.innerHTML = markup;
  created.push(table);
  return table;
}

afterEach(() => {
  for (const element of created.splice(0)) element.remove();
});

describe("measureColumnFitWidth", () => {
  test("measures the widest cell plus its padding", () => {
    const table = buildTable(`
      <thead><tr><th>Name</th><th>Age</th></tr></thead>
      <tbody>
        <tr><td>Alive</td><td>28</td></tr>
        <tr><td>Bartholomew</td><td>3.000</td></tr>
      </tbody>`);
    const widest = table.querySelector("tbody tr:last-child td") as HTMLElement;
    widest.style.paddingLeft = "10px";

    const head = table.querySelector("th");
    const width = measureColumnFitWidth(head, (text) => text.length * 10);

    // "Bartholomew" (11 chars) + 10px left padding.
    expect(width).toBe(120);
  });

  test("strips the decorative sort glyph from header measurement", () => {
    const table = buildTable(
      '<thead><tr><th>Name<span class="shin-table-sort-icon">⇅</span></th></tr></thead>',
    );
    const head = table.querySelector("th");
    // "Name" -> 4 chars; the ⇅ glyph must not inflate the fit width.
    expect(measureColumnFitWidth(head, (text) => text.length * 10)).toBe(40);
  });

  test("ignores the resizer handle markup in the header", () => {
    const table = buildTable(
      '<thead><tr><th>Name<div class="shin-table-resizer"></div></th></tr></thead>',
    );
    const head = table.querySelector("th");
    expect(measureColumnFitWidth(head, (text) => text.length * 10)).toBe(40);
  });

  test("returns null for a missing or detached column", () => {
    expect(measureColumnFitWidth(null, (text) => text.length)).toBeNull();
    expect(measureColumnFitWidth(document.createElement("th"), (text) => text.length)).toBeNull();
  });

  test("returns null when every cell in the column is empty", () => {
    const table = buildTable("<thead><tr><th></th></tr></thead><tbody><tr><td> </td></tr></tbody>");
    const head = table.querySelector("th");
    expect(measureColumnFitWidth(head, (text) => text.length * 10)).toBeNull();
  });

  test("degrades to null when no canvas measurer is available", () => {
    const table = buildTable("<thead><tr><th>Name</th></tr></thead>");
    const head = table.querySelector("th");
    // happy-dom has no 2d canvas context; the default measurer must degrade
    // gracefully (callers fall back to the declared width) instead of throwing.
    expect(measureColumnFitWidth(head)).toBeNull();
  });
});
