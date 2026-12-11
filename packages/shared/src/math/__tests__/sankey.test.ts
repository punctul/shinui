import { describe, expect, it } from "bun:test";
import { getSankeyLayout } from "../sankey";

describe("getSankeyLayout", () => {
  it("returns an empty layout for empty or invalid bounds", () => {
    expect(getSankeyLayout([], [], { width: 300, height: 200 })).toEqual({
      nodes: [],
      links: [],
      layers: 0,
      hasCycle: false,
    });
    expect(getSankeyLayout([{ id: "a" }], [], { width: 0, height: 200 }).nodes).toEqual([]);
  });

  it("layers a chain and produces ribbon paths", () => {
    const layout = getSankeyLayout(
      [{ id: "a" }, { id: "b" }, { id: "c" }],
      [
        { source: "a", target: "b", value: 10 },
        { source: "b", target: "c", value: 10 },
      ],
      { width: 300, height: 200 },
    );

    expect(layout.layers).toBe(3);
    expect(layout.hasCycle).toBe(false);
    expect(layout.nodes.map((node) => node.layer)).toEqual([0, 1, 2]);
    expect(layout.nodes.map((node) => node.height)).toEqual([200, 200, 200]);
    expect(layout.nodes[2]!.x).toBeGreaterThan(layout.nodes[1]!.x);
    expect(layout.links).toHaveLength(2);
    expect(layout.links[0]!.path.startsWith("M ")).toBe(true);
    expect(layout.links[0]!.path.endsWith("Z")).toBe(true);
  });

  it("splits node height by value and filters invalid links", () => {
    const layout = getSankeyLayout(
      [{ id: "a" }, { id: "b" }, { id: "c" }],
      [
        { source: "a", target: "b", value: 6 },
        { source: "a", target: "c", value: 4 },
        { source: "a", target: "missing", value: 100 },
        { source: "a", target: "a", value: 50 },
        { source: "a", target: "b", value: 0 },
      ],
      { width: 300, height: 200 },
    );

    const b = layout.nodes.find((node) => node.id === "b")!;
    const c = layout.nodes.find((node) => node.id === "c")!;
    // Layer 1 has two nodes, so 8px padding leaves 192px for 10 units.
    expect(b.height).toBeCloseTo(115.2);
    expect(c.height).toBeCloseTo(76.8);
    expect(b.height / c.height).toBeCloseTo(6 / 4);
    expect(layout.links).toHaveLength(2);
  });

  it("marks cycles and drops backward links", () => {
    const layout = getSankeyLayout(
      [{ id: "a" }, { id: "b" }],
      [
        { source: "a", target: "b", value: 1 },
        { source: "b", target: "a", value: 1 },
      ],
      { width: 300, height: 200 },
    );

    expect(layout.hasCycle).toBe(true);
    expect(layout.links).toHaveLength(1);
    expect(layout.links[0]!.source).toBe("a");
  });

  it("drops isolated nodes and links when every value is invalid", () => {
    const layout = getSankeyLayout(
      [{ id: "a" }, { id: "b" }],
      [{ source: "a", target: "b", value: Number.NaN }],
      { width: 300, height: 200 },
    );

    expect(layout.nodes).toHaveLength(0);
    expect(layout.links).toHaveLength(0);
  });
});
