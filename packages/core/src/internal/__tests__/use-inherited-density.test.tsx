import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { useInheritedDensity } from "../hooks/use-inherited-density";

function Probe({
  explicit,
  active = true,
}: {
  explicit?: "compact" | "default" | "ultra" | undefined;
  active?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const resolved = useInheritedDensity(explicit, ref, active);
  return <div ref={ref} data-testid="anchor" data-resolved={resolved ?? "none"} />;
}

describe("useInheritedDensity", () => {
  test("reads the nearest [data-density] ancestor when active", () => {
    render(
      <div data-density="compact">
        <Probe />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("compact");
  });

  test("returns undefined outside any density wrapper", () => {
    render(<Probe />);
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("none");
  });

  test("explicit density wins over an ancestor scope", () => {
    render(
      <div data-density="compact">
        <Probe explicit="ultra" />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("ultra");
  });

  test("ignores invalid density attribute values", () => {
    render(
      <div data-density="bogus">
        <Probe />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("none");
  });

  test("waits for active and re-reads the current wrapper when reopened", () => {
    const { rerender } = render(
      <div data-density="compact">
        <Probe active={false} />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("none");

    rerender(
      <div data-density="compact">
        <Probe active />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("compact");

    rerender(
      <div data-density="ultra">
        <Probe active={false} />
      </div>,
    );
    rerender(
      <div data-density="ultra">
        <Probe active />
      </div>,
    );
    expect(screen.getByTestId("anchor").getAttribute("data-resolved")).toBe("ultra");
  });
});
