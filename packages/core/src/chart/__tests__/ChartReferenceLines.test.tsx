import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ChartReferenceLines } from "../parts/ChartReferenceLines";

describe("ChartReferenceLines", () => {
  test("skips non-finite values so no NaN/Infinity coordinates are rendered", () => {
    const { container } = render(
      <svg aria-label="Reference lines">
        <ChartReferenceLines
          lines={[
            { value: Number.NaN, label: "NaN" },
            { value: Number.POSITIVE_INFINITY, label: "Infinity" },
            { value: Number.NEGATIVE_INFINITY, label: "-Infinity" },
            { value: 25, label: "Target" },
          ]}
          scaleY={(value) => value}
          pad={{ top: 10, right: 10, bottom: 10, left: 10 }}
          width={200}
          height={100}
        />
      </svg>,
    );

    expect(container.querySelectorAll(".shin-chart-reference-line")).toHaveLength(1);
    expect(container.textContent).toContain("Target");
    expect(container.textContent).not.toContain("NaN");
    expect(container.textContent).not.toContain("Infinity");
    for (const node of container.querySelectorAll("*")) {
      for (const attr of [...node.attributes]) {
        expect(attr.value).not.toContain("NaN");
        expect(attr.value).not.toContain("Infinity");
      }
    }
  });
});
