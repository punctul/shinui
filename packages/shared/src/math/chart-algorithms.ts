/**
 * Creates linear scale mapping domain [min, max] to pixel range [rMin, rMax].
 */
export function getLinearScale(
  [dMin, dMax]: [number, number],
  [rMin, rMax]: [number, number],
): (val: number) => number {
  if (dMax === dMin) {
    return () => (rMin + rMax) / 2;
  }
  const slope = (rMax - rMin) / (dMax - dMin);
  return (val: number) => rMin + (val - dMin) * slope;
}

/**
 * Largest Triangle Three Buckets (LTTB) Downsampling Algorithm.
 * Reduces large datasets to target threshold points while preserving visual peaks and troughs.
 */
export function downsampleLTTB(
  data: readonly [number, number][],
  threshold: number,
): [number, number][] {
  if (threshold >= data.length) {
    return [...data];
  }
  if (threshold <= 2) {
    // LTTB needs >= 3 buckets; still honor the cap by keeping the endpoints.
    return data.length <= 2 ? [...data] : [data[0]!, data[data.length - 1]!];
  }

  const sampled: [number, number][] = [];
  const bucketSize = (data.length - 2) / (threshold - 2);

  let a = 0;
  sampled.push(data[a]!);

  for (let i = 0; i < threshold - 2; i++) {
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeEnd = Math.min(Math.floor((i + 2) * bucketSize) + 1, data.length);

    let avgX = 0;
    let avgY = 0;
    const avgRangeLength = avgRangeEnd - avgRangeStart;

    for (let j = avgRangeStart; j < avgRangeEnd; j++) {
      avgX += data[j]![0];
      avgY += data[j]![1];
    }
    avgX /= avgRangeLength || 1;
    avgY /= avgRangeLength || 1;

    const rangeOffs = Math.floor(i * bucketSize) + 1;
    const rangeTo = Math.min(Math.floor((i + 1) * bucketSize) + 1, data.length);

    const pointAX = data[a]![0];
    const pointAY = data[a]![1];

    let maxArea = -1;
    let maxAreaPointIndex = rangeOffs;

    for (let j = rangeOffs; j < rangeTo; j++) {
      const area =
        Math.abs(
          (pointAX - avgX) * (data[j]![1] - pointAY) - (pointAX - data[j]![0]) * (avgY - pointAY),
        ) * 0.5;

      if (area > maxArea) {
        maxArea = area;
        maxAreaPointIndex = j;
      }
    }

    sampled.push(data[maxAreaPointIndex]!);
    a = maxAreaPointIndex;
  }

  sampled.push(data[data.length - 1]!);
  return sampled;
}

/**
 * Computes a smooth Monotone Cubic Spline (Fritsch-Carlson) SVG path string.
 * Guaranteed zero artificial overshoot and smooth transitions.
 */
export function getMonotoneSplinePath(points: readonly [number, number][]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0]![0]},${points[0]![1]}`;
  if (n === 2) {
    return `M ${points[0]![0]},${points[0]![1]} L ${points[1]![0]},${points[1]![1]}`;
  }

  // 1. Calculate secants (slopes) dx and dy
  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const diffX = points[i + 1]![0] - points[i]![0];
    const diffY = points[i + 1]![1] - points[i]![1];
    dx.push(diffX);
    dy.push(diffY);
    slopes.push(diffX === 0 ? 0 : diffY / diffX);
  }

  // 2. Initialize tangents m
  const m: number[] = [slopes[0]!];
  for (let i = 1; i < n - 1; i++) {
    const mPrev = slopes[i - 1]!;
    const mCurr = slopes[i]!;
    if (mPrev * mCurr <= 0) {
      m.push(0);
    } else {
      const commonDx = dx[i - 1]! + dx[i]!;
      m.push((3 * commonDx) / ((commonDx + dx[i]!) / mPrev + (commonDx + dx[i - 1]!) / mCurr));
    }
  }
  m.push(slopes[n - 2]!);

  // 3. Construct cubic Bézier path commands
  let path = `M ${points[0]![0]},${points[0]![1]}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const deltaX = dx[i]! / 3;

    const cp1x = p0[0] + deltaX;
    const cp1y = p0[1] + m[i]! * deltaX;
    const cp2x = p1[0] - deltaX;
    const cp2y = p1[1] - m[i + 1]! * deltaX;

    path += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`;
  }

  return path;
}

/**
 * Creates straight line SVG path string.
 */
export function getLinearPath(points: readonly [number, number][]): string {
  if (points.length === 0) return "";
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]!.toFixed(2)},${p[1]!.toFixed(2)}`)
    .join(" ");
}

/**
 * Binary search for closest index given sorted X positions.
 * O(log n) alternative to linear scan for mouse hover tracking.
 */
export function findClosestIndexBinary(
  mouseX: number,
  scaleX: (index: number) => number,
  n: number,
): number {
  if (n <= 1) return 0;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (scaleX(mid) < mouseX) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  if (lo > 0 && Math.abs(scaleX(lo - 1) - mouseX) < Math.abs(scaleX(lo) - mouseX)) {
    return lo - 1;
  }
  return lo;
}
