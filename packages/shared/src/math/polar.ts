/**
 * Maps polar coordinates (center, radius, angle in radians) to Cartesian (x, y).
 */
export function getPolarCoordinates(
  cx: number,
  cy: number,
  radius: number,
  angleInRadians: number,
): [number, number] {
  return [cx + radius * Math.cos(angleInRadians), cy + radius * Math.sin(angleInRadians)];
}

/**
 * Converts degrees to radians.
 */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
