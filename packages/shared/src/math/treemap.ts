export interface TreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TreemapItem {
  value: number;
  [key: string]: unknown;
}

export type TreemapNode<T extends TreemapItem = TreemapItem> = T & TreemapRect;

/**
 * Computes a squarified treemap layout (Bruls, Huizing, van Wijk).
 * Partitions a rectangular area into non-overlapping sub-rectangles with aspect ratios close to 1:1.
 */
export function getSquarifiedTreemap<T extends TreemapItem>(
  items: readonly T[],
  bounds: TreemapRect,
): TreemapNode<T>[] {
  if (
    items.length === 0 ||
    !Number.isFinite(bounds.width) ||
    !Number.isFinite(bounds.height) ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return [];
  }

  const validItems = items
    .filter((d) => Number.isFinite(d.value) && d.value > 0)
    .toSorted((a, b) => b.value - a.value);

  if (validItems.length === 0) {
    return [];
  }

  const totalValue = validItems.reduce((acc, item) => acc + item.value, 0);
  const totalArea = bounds.width * bounds.height;
  const areas = validItems.map((item) => (item.value / totalValue) * totalArea);

  const result: TreemapNode<T>[] = [];
  const currentBounds = { ...bounds };
  let row: { item: T; area: number }[] = [];
  let rowSum = 0;

  // `validItems` is sorted descending, so worst aspect ratio is always at the
  // largest (first) or smallest (last / candidate) area in the row.
  function worst(sideLength: number, extraArea = 0): number {
    const total = rowSum + extraArea;
    if (sideLength <= 0 || total <= 0) return Infinity;
    const maxArea = row[0]?.area ?? extraArea;
    const minArea = extraArea > 0 ? extraArea : (row[row.length - 1]?.area ?? 0);
    const sSq = total * total;
    const sideSq = sideLength * sideLength;
    let maxAspect = 0;
    if (maxArea > 0) {
      maxAspect = Math.max(maxAspect, (sideSq * maxArea) / sSq, sSq / (sideSq * maxArea));
    }
    if (minArea > 0) {
      maxAspect = Math.max(maxAspect, (sideSq * minArea) / sSq, sSq / (sideSq * minArea));
    }
    return maxAspect;
  }

  function layoutRow(rowToLayout: { item: T; area: number }[], rowArea: number) {
    if (rowToLayout.length === 0) return;
    const isHorizontal = currentBounds.width >= currentBounds.height;
    const sideLength = isHorizontal ? currentBounds.height : currentBounds.width;
    const rowThickness = sideLength > 0 ? rowArea / sideLength : 0;

    let offset = 0;
    for (const { item, area } of rowToLayout) {
      const itemLength = rowThickness > 0 ? area / rowThickness : 0;
      if (isHorizontal) {
        result.push({
          ...item,
          x: currentBounds.x,
          y: currentBounds.y + offset,
          width: rowThickness,
          height: itemLength,
        });
      } else {
        result.push({
          ...item,
          x: currentBounds.x + offset,
          y: currentBounds.y,
          width: itemLength,
          height: rowThickness,
        });
      }
      offset += itemLength;
    }

    if (isHorizontal) {
      currentBounds.x += rowThickness;
      currentBounds.width = Math.max(0, currentBounds.width - rowThickness);
    } else {
      currentBounds.y += rowThickness;
      currentBounds.height = Math.max(0, currentBounds.height - rowThickness);
    }
  }

  for (let i = 0; i < validItems.length; i++) {
    const item = validItems[i]!;
    const area = areas[i]!;
    const isHorizontal = currentBounds.width >= currentBounds.height;
    const sideLength = isHorizontal ? currentBounds.height : currentBounds.width;

    // Incremental worst-aspect check (no per-iteration array allocations).
    const currentWorst = row.length === 0 ? Infinity : worst(sideLength);
    const nextWorst = worst(sideLength, area);

    if (row.length === 0 || nextWorst <= currentWorst) {
      row.push({ item, area });
      rowSum += area;
    } else {
      layoutRow(row, rowSum);
      row = [{ item, area }];
      rowSum = area;
    }
  }

  if (row.length > 0) {
    layoutRow(row, rowSum);
  }

  return result;
}
