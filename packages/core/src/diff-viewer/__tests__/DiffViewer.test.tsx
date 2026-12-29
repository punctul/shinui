import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { buildHunks } from "../build-hunks";
import { DiffViewer } from "../DiffViewer";

const lines = Array.from({ length: 20 }, (_, index) => `line ${index + 1}`);
const before = lines.join("\n");
const after = lines.map((line) => (line === "line 10" ? "line ten" : line)).join("\n");

describe("DiffViewer", () => {
  test("keeps context around a change and collapses the rest", () => {
    const hunks = buildHunks(before, after, 3);
    expect(hunks.map((hunk) => [hunk.collapsed, hunk.rows.length])).toEqual([
      [true, 6],
      [false, 7],
      [true, 7],
    ]);
  });

  test("announces added and removed lines with totals", () => {
    const { container } = render(<DiffViewer before={before} after={after} title="config" />);
    expect(screen.getByText("1 added, 1 removed")).toBeDefined();
    const changed = [...container.querySelectorAll('[data-type="add"], [data-type="remove"]')];
    expect(changed.map((node) => node.textContent)).toEqual([
      "10-Removed: line 10",
      "10+Added: line ten",
    ]);
    expect(container.querySelectorAll("details")).toHaveLength(2);
  });

  test("pairs old and new lines side by side in split view", () => {
    const { container } = render(<DiffViewer before={"a\nb"} after={"a\nc\nd"} view="split" />);
    const pairs = [...container.querySelectorAll(".shin-diff-viewer-pair")];
    expect(pairs).toHaveLength(3);
    expect(pairs[2]?.firstElementChild?.getAttribute("data-type")).toBe("empty");
  });

  test("treats a changed final newline as a change", () => {
    render(<DiffViewer before="a" after={"a\n"} />);
    expect(screen.queryByText("No changes")).toBeNull();
    expect(screen.getByText("1 added, 1 removed")).toBeDefined();
  });

  test("says when nothing changed", () => {
    render(<DiffViewer before={before} after={before} />);
    expect(screen.getByText("No changes")).toBeDefined();
  });
});
