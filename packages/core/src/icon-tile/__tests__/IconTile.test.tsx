import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { IconTile } from "../IconTile";

describe("IconTile (RSC Icon Surface)", () => {
  it("renders a span with default size, variant, and color", () => {
    render(<IconTile data-testid="tile">★</IconTile>);

    const tile = screen.getByTestId("tile");
    expect(tile.tagName.toLowerCase()).toBe("span");
    expect(tile.className).toContain("shin-icon-tile");
    expect(tile.getAttribute("data-size")).toBe("md");
    expect(tile.getAttribute("data-variant")).toBe("neutral");
    expect(tile.getAttribute("data-color")).toBe("primary");
    expect(tile.textContent).toBe("★");
  });

  it("supports size and variant scales", () => {
    render(
      <IconTile size="xl" variant="solid" data-testid="tile-xl">
        ★
      </IconTile>,
    );

    const tile = screen.getByTestId("tile-xl");
    expect(tile.getAttribute("data-size")).toBe("xl");
    expect(tile.getAttribute("data-variant")).toBe("solid");
  });

  it("supports token and custom color via the Intent Channel", () => {
    const { rerender } = render(
      <IconTile color="accent" data-testid="tile-color">
        ★
      </IconTile>,
    );

    let tile = screen.getByTestId("tile-color");
    expect(tile.getAttribute("data-color")).toBe("accent");
    expect(tile.getAttribute("style")).toBeNull();

    rerender(
      <IconTile color="#6366f1" data-testid="tile-color">
        ★
      </IconTile>,
    );

    tile = screen.getByTestId("tile-color");
    expect(tile.getAttribute("data-color")).toBe("custom");
    expect(tile.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });

  it("forwards native props and refs", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <IconTile ref={ref} aria-hidden="true" data-testid="tile-props">
        ★
      </IconTile>,
    );

    const tile = screen.getByTestId("tile-props");
    expect(tile.getAttribute("aria-hidden")).toBe("true");
    expect(ref.current).toBe(tile);
  });
});
