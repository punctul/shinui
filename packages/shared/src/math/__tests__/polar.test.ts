import { describe, expect, it } from "bun:test";
import { degreesToRadians, getPolarCoordinates } from "../polar";

describe("polar coordinates", () => {
  it("converts degrees to radians accurately", () => {
    expect(degreesToRadians(0)).toBe(0);
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI);
    expect(degreesToRadians(90)).toBeCloseTo(Math.PI / 2);
    expect(degreesToRadians(360)).toBeCloseTo(Math.PI * 2);
  });

  it("calculates polar coordinates correctly", () => {
    const cx = 100;
    const cy = 100;
    const radius = 50;

    // Angle 0: pointing right (cx + r, cy)
    const [x0, y0] = getPolarCoordinates(cx, cy, radius, 0);
    expect(x0).toBeCloseTo(150);
    expect(y0).toBeCloseTo(100);

    // Angle PI / 2: pointing down (cx, cy + r)
    const [x90, y90] = getPolarCoordinates(cx, cy, radius, Math.PI / 2);
    expect(x90).toBeCloseTo(100);
    expect(y90).toBeCloseTo(150);

    // Angle -PI / 2: pointing up (cx, cy - r)
    const [xTop, yTop] = getPolarCoordinates(cx, cy, radius, -Math.PI / 2);
    expect(xTop).toBeCloseTo(100);
    expect(yTop).toBeCloseTo(50);
  });
});
