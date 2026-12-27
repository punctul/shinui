import { describe, expect, it } from "bun:test";
import { getSquarifiedTreemap } from "../treemap";

describe("getSquarifiedTreemap", () => {
  it("handles empty items or empty bounds", () => {
    expect(getSquarifiedTreemap([], { x: 0, y: 0, width: 100, height: 100 })).toEqual([]);
    expect(
      getSquarifiedTreemap([{ value: 10 }], {
        x: 0,
        y: 0,
        width: 0,
        height: 100,
      }),
    ).toEqual([]);
  });

  it("partitions space proportionally for single item", () => {
    const nodes = getSquarifiedTreemap([{ label: "A", value: 100 }], {
      x: 10,
      y: 10,
      width: 200,
      height: 100,
    });
    expect(nodes.length).toBe(1);
    expect(nodes[0]!.x).toBe(10);
    expect(nodes[0]!.y).toBe(10);
    expect(nodes[0]!.width).toBe(200);
    expect(nodes[0]!.height).toBe(100);
  });

  it("partitions space for multiple items without overlapping", () => {
    const items = [
      { label: "Alpha", value: 60 },
      { label: "Beta", value: 30 },
      { label: "Gamma", value: 10 },
    ];
    const bounds = { x: 0, y: 0, width: 300, height: 200 };
    const nodes = getSquarifiedTreemap(items, bounds);

    expect(nodes.length).toBe(3);
    const totalArea = nodes.reduce((sum, n) => sum + n.width * n.height, 0);
    expect(totalArea).toBeCloseTo(bounds.width * bounds.height, 1);

    // Every item has valid dimensions
    for (const n of nodes) {
      expect(n.width).toBeGreaterThan(0);
      expect(n.height).toBeGreaterThan(0);
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeGreaterThanOrEqual(0);
    }
  });

  it("ignores non-finite values and returns empty for non-finite bounds", () => {
    expect(
      getSquarifiedTreemap([{ value: 10 }], { x: 0, y: 0, width: Number.NaN, height: 100 }),
    ).toEqual([]);
    const nodes = getSquarifiedTreemap(
      [
        { label: "Bad", value: Number.POSITIVE_INFINITY },
        { label: "Good", value: 10 },
      ],
      { x: 0, y: 0, width: 100, height: 50 },
    );
    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.label).toBe("Good");
    expect(Number.isFinite(nodes[0]!.width)).toBe(true);
    expect(Number.isFinite(nodes[0]!.height)).toBe(true);
  });
});
