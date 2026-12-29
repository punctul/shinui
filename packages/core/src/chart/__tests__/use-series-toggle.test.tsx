import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { type ChartInputData, useSeriesToggle } from "../hooks/use-series-toggle";
import type { ChartDataPoint, ChartSeries } from "../types";

interface HarnessProps {
  series: readonly ChartSeries[] | undefined;
  data: ChartInputData;
  xDomain?: readonly [number, number] | undefined;
}

const labelOf = (d: number | ChartDataPoint | Record<string, unknown>): string =>
  typeof d === "object" && d !== null && "label" in d ? String(d.label) : String(d);

function ToggleHarness({ series, data, xDomain }: HarnessProps) {
  const { computedSeries, visibleData, handleToggleSeries } = useSeriesToggle({
    series,
    data,
    xDomain,
  });
  return (
    <div>
      <ul data-testid="series">
        {(computedSeries ?? []).map((s) => (
          <li key={s.key}>{`${s.key}:${s.active ? "on" : "off"}`}</li>
        ))}
      </ul>
      <ul data-testid="visible">
        {visibleData.map((d, i) => (
          <li key={`visible-${i}`}>{labelOf(d)}</li>
        ))}
      </ul>
      {(computedSeries ?? []).map((s) => (
        <button key={`btn-${s.key}`} type="button" onClick={() => handleToggleSeries(s.key)}>
          {`toggle-${s.key}`}
        </button>
      ))}
    </div>
  );
}

const visibleLabels = (): string[] =>
  Array.from(screen.getByTestId("visible").children).map((el) => el.textContent ?? "");

describe("useSeriesToggle", () => {
  const series: ChartSeries[] = [
    { key: "a", label: "A" },
    { key: "b", label: "B", active: false },
  ];

  test("derives computedSeries from declared active flags initially", () => {
    render(<ToggleHarness series={series} data={[{ label: "A", value: 1 }]} />);

    expect(screen.getByText("a:on")).toBeDefined();
    expect(screen.getByText("b:off")).toBeDefined();
  });

  test("toggling a series off and on updates computedSeries", () => {
    render(<ToggleHarness series={series} data={[{ label: "A", value: 1 }]} />);

    fireEvent.click(screen.getByText("toggle-a"));
    expect(screen.getByText("a:off")).toBeDefined();
    expect(screen.getByText("b:off")).toBeDefined();

    fireEvent.click(screen.getByText("toggle-a"));
    expect(screen.getByText("a:on")).toBeDefined();

    fireEvent.click(screen.getByText("toggle-b"));
    expect(screen.getByText("b:on")).toBeDefined();
  });

  test("visibleData returns full data without xDomain and slices with xDomain", () => {
    const data = [
      { label: "A", value: 1 },
      { label: "B", value: 2 },
      { label: "C", value: 3 },
      { label: "D", value: 4 },
      { label: "E", value: 5 },
    ];

    const { rerender } = render(<ToggleHarness series={undefined} data={data} />);
    expect(visibleLabels()).toEqual(["A", "B", "C", "D", "E"]);
    expect(screen.getByTestId("series").children).toHaveLength(0);

    rerender(<ToggleHarness series={undefined} data={data} xDomain={[1, 3]} />);
    expect(visibleLabels()).toEqual(["B", "C", "D"]);
  });
});
