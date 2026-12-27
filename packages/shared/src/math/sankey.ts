export interface SankeyNodeInput {
  id: string;
  label?: string | undefined;
  [key: string]: unknown;
}

export interface SankeyLinkInput {
  source: string;
  target: string;
  value: number;
  [key: string]: unknown;
}

export interface SankeyNodeLayout {
  id: string;
  label: string;
  layer: number;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SankeyLinkLayout {
  source: string;
  target: string;
  value: number;
  /** SVG ribbon path in viewBox units. */
  path: string;
  /** Ribbon thickness at the source end, in viewBox units. */
  thickness: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface SankeyLayout {
  nodes: SankeyNodeLayout[];
  links: SankeyLinkLayout[];
  layers: number;
  /**
   * True when the input had a cycle. Backward links are dropped from `links`
   * so the layout stays readable; upgrade path is a cyclic-flow solver.
   */
  hasCycle: boolean;
}

export interface SankeyLayoutOptions {
  /** Node bar width in viewBox units (default: 14). */
  nodeWidth?: number | undefined;
  /** Vertical gap between nodes in the same layer (default: 8). */
  nodePadding?: number | undefined;
}

const EMPTY_LAYOUT: SankeyLayout = { nodes: [], links: [], layers: 0, hasCycle: false };

function compareIds(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function ribbonPath(
  x0: number,
  top0: number,
  bottom0: number,
  x1: number,
  top1: number,
  bottom1: number,
): string {
  const mid = (x0 + x1) / 2;
  return [
    `M ${x0} ${top0}`,
    `C ${mid} ${top0}, ${mid} ${top1}, ${x1} ${top1}`,
    `L ${x1} ${bottom1}`,
    `C ${mid} ${bottom1}, ${mid} ${bottom0}, ${x0} ${bottom0}`,
    "Z",
  ].join(" ");
}

/**
 * Computes a layered Sankey layout (DAG longest-path layering, proportional
 * node/ribbon thickness). Cycles mark `hasCycle` and drop only the backward
 * links, so a mostly valid flow diagram still renders.
 */
export function getSankeyLayout(
  nodes: readonly SankeyNodeInput[],
  links: readonly SankeyLinkInput[],
  bounds: { width: number; height: number },
  options: SankeyLayoutOptions = {},
): SankeyLayout {
  if (
    nodes.length === 0 ||
    !Number.isFinite(bounds.width) ||
    !Number.isFinite(bounds.height) ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return EMPTY_LAYOUT;
  }

  const rawNodeWidth = options.nodeWidth;
  const rawNodePadding = options.nodePadding;
  const nodeWidth = Math.max(
    1,
    rawNodeWidth !== undefined && Number.isFinite(rawNodeWidth) ? rawNodeWidth : 14,
  );
  const nodePadding = Math.max(
    0,
    rawNodePadding !== undefined && Number.isFinite(rawNodePadding) ? rawNodePadding : 8,
  );

  const nodeById = new Map<string, SankeyNodeInput>();
  for (const node of nodes) {
    if (!nodeById.has(node.id)) nodeById.set(node.id, node);
  }
  const sortedIds = [...nodeById.keys()].toSorted(compareIds);

  const outgoing = new Map<string, SankeyLinkInput[]>();
  for (const id of nodeById.keys()) outgoing.set(id, []);

  const hasSelfLoop = links.some(
    (link) =>
      link.source === link.target &&
      nodeById.has(link.source) &&
      Number.isFinite(link.value) &&
      link.value > 0,
  );

  const validLinks = links.filter((link) => {
    if (!Number.isFinite(link.value) || link.value <= 0) return false;
    if (link.source === link.target) return false;
    return nodeById.has(link.source) && nodeById.has(link.target);
  });

  for (const link of validLinks) outgoing.get(link.source)?.push(link);
  for (const list of outgoing.values()) {
    list.sort((a, b) => compareIds(a.target, b.target));
  }

  // Deterministic DFS breaks cycles by dropping back edges, so downstream
  // nodes still layer after their cyclic parents regardless of input order.
  const visitState = new Map<string, 0 | 1 | 2>();
  const backEdges = new Set<SankeyLinkInput>();
  for (const start of sortedIds) {
    if ((visitState.get(start) ?? 0) !== 0) continue;
    visitState.set(start, 1);
    const stack: { id: string; links: SankeyLinkInput[]; index: number }[] = [
      { id: start, links: outgoing.get(start) ?? [], index: 0 },
    ];
    while (stack.length > 0) {
      const frame = stack[stack.length - 1]!;
      if (frame.index >= frame.links.length) {
        visitState.set(frame.id, 2);
        stack.pop();
        continue;
      }
      const link = frame.links[frame.index]!;
      frame.index += 1;
      const targetState = visitState.get(link.target) ?? 0;
      if (targetState === 1) {
        backEdges.add(link);
      } else if (targetState === 0) {
        visitState.set(link.target, 1);
        stack.push({ id: link.target, links: outgoing.get(link.target) ?? [], index: 0 });
      }
    }
  }

  const hasCycle = hasSelfLoop || backEdges.size > 0;
  const forwardLinks = validLinks.filter((link) => !backEdges.has(link));

  // Longest-path layering via Kahn's algorithm on the acyclic forward links.
  const indegree = new Map<string, number>();
  for (const id of nodeById.keys()) indegree.set(id, 0);
  for (const link of forwardLinks) {
    indegree.set(link.target, (indegree.get(link.target) ?? 0) + 1);
  }

  const layer = new Map<string, number>();
  for (const id of nodeById.keys()) layer.set(id, 0);

  const queue = [...nodeById.keys()].filter((id) => (indegree.get(id) ?? 0) === 0);
  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor]!;
    cursor += 1;

    for (const link of outgoing.get(id) ?? []) {
      if (backEdges.has(link)) continue;
      const nextLayer = (layer.get(id) ?? 0) + 1;
      if (nextLayer > (layer.get(link.target) ?? 0)) {
        layer.set(link.target, nextLayer);
      }
      const remaining = (indegree.get(link.target) ?? 0) - 1;
      indegree.set(link.target, remaining);
      if (remaining === 0) queue.push(link.target);
    }
  }

  const layeredLinks = forwardLinks;

  const incomingValues = new Map<string, number>();
  const outgoingValues = new Map<string, number>();
  for (const id of nodeById.keys()) {
    incomingValues.set(id, 0);
    outgoingValues.set(id, 0);
  }
  for (const link of layeredLinks) {
    outgoingValues.set(link.source, (outgoingValues.get(link.source) ?? 0) + link.value);
    incomingValues.set(link.target, (incomingValues.get(link.target) ?? 0) + link.value);
  }

  const values = new Map<string, number>();
  for (const id of nodeById.keys()) {
    // A node's thickness follows the larger of its inbound/outbound flow so a
    // pass-through node does not render twice as tall as its neighbours.
    values.set(id, Math.max(incomingValues.get(id) ?? 0, outgoingValues.get(id) ?? 0));
  }

  const rawByLayer = new Map<number, SankeyNodeInput[]>();
  for (const id of sortedIds) {
    const node = nodeById.get(id);
    if (!node || (values.get(node.id) ?? 0) <= 0) continue;
    const nodeLayer = layer.get(node.id) ?? 0;
    const group = rawByLayer.get(nodeLayer) ?? [];
    group.push(node);
    rawByLayer.set(nodeLayer, group);
  }

  if (rawByLayer.size === 0) return { ...EMPTY_LAYOUT, hasCycle };

  // Compact populated layer indices to 0..k so pure cycles never leave layer 0 empty.
  const sortedLayerKeys = [...rawByLayer.keys()].toSorted((a, b) => a - b);
  const byLayer = new Map<number, SankeyNodeInput[]>();
  sortedLayerKeys.forEach((rawKey, compacted) => {
    const group = rawByLayer.get(rawKey);
    if (group) byLayer.set(compacted, group);
  });

  const maxLayer = byLayer.size - 1;
  const layerGap = maxLayer > 0 ? Math.max(0, bounds.width - nodeWidth) / maxLayer : 0;
  const nodeLayouts: SankeyNodeLayout[] = [];
  const layoutById = new Map<string, SankeyNodeLayout>();
  const scaleByLayer = new Map<number, number>();

  for (const [nodeLayer, group] of byLayer) {
    const available = Math.max(0, bounds.height - nodePadding * (group.length - 1));
    const total = group.reduce((sum, node) => sum + (values.get(node.id) ?? 0), 0);
    const scale = total > 0 ? available / total : 0;
    scaleByLayer.set(nodeLayer, scale);

    let y = 0;
    for (const node of group) {
      const value = values.get(node.id) ?? 0;
      const height = value * scale;
      const layout: SankeyNodeLayout = {
        id: node.id,
        label: node.label ?? node.id,
        layer: nodeLayer,
        value,
        x: nodeLayer * layerGap,
        y,
        width: nodeWidth,
        height,
      };
      nodeLayouts.push(layout);
      layoutById.set(node.id, layout);
      y += height + nodePadding;
    }
  }

  const outgoingLinks = new Map<string, SankeyLinkInput[]>();
  const incomingLinks = new Map<string, SankeyLinkInput[]>();
  for (const layout of nodeLayouts) {
    outgoingLinks.set(layout.id, []);
    incomingLinks.set(layout.id, []);
  }
  for (const link of layeredLinks) {
    outgoingLinks.get(link.source)?.push(link);
    incomingLinks.get(link.target)?.push(link);
  }

  // Sort ribbons by the opposite endpoint to keep crossings near-minimal.
  for (const [id, list] of outgoingLinks) {
    list.sort((a, b) => (layoutById.get(a.target)?.y ?? 0) - (layoutById.get(b.target)?.y ?? 0));
    outgoingLinks.set(id, list);
  }
  for (const [id, list] of incomingLinks) {
    list.sort((a, b) => (layoutById.get(a.source)?.y ?? 0) - (layoutById.get(b.source)?.y ?? 0));
    incomingLinks.set(id, list);
  }

  const sourceOffset = new Map<SankeyLinkInput, number>();
  for (const [id, list] of outgoingLinks) {
    const sourceLayout = layoutById.get(id);
    const scale = sourceLayout ? (scaleByLayer.get(sourceLayout.layer) ?? 0) : 0;
    let offset = 0;
    for (const link of list) {
      sourceOffset.set(link, offset);
      offset += link.value * scale;
    }
  }

  const targetOffset = new Map<SankeyLinkInput, number>();
  for (const [id, list] of incomingLinks) {
    const targetLayout = layoutById.get(id);
    const scale = targetLayout ? (scaleByLayer.get(targetLayout.layer) ?? 0) : 0;
    let offset = 0;
    for (const link of list) {
      targetOffset.set(link, offset);
      offset += link.value * scale;
    }
  }

  const linkLayouts: SankeyLinkLayout[] = [];
  for (const link of layeredLinks) {
    const sourceLayout = layoutById.get(link.source)!;
    const targetLayout = layoutById.get(link.target)!;
    const sourceScale = scaleByLayer.get(sourceLayout.layer) ?? 0;
    const targetScale = scaleByLayer.get(targetLayout.layer) ?? 0;
    const sourceThickness = link.value * sourceScale;
    const targetThickness = link.value * targetScale;
    const x0 = sourceLayout.x + sourceLayout.width;
    const x1 = targetLayout.x;
    const sourceCenter = sourceLayout.y + (sourceOffset.get(link) ?? 0) + sourceThickness / 2;
    const targetCenter = targetLayout.y + (targetOffset.get(link) ?? 0) + targetThickness / 2;

    linkLayouts.push({
      source: link.source,
      target: link.target,
      value: link.value,
      path: ribbonPath(
        x0,
        sourceCenter - sourceThickness / 2,
        sourceCenter + sourceThickness / 2,
        x1,
        targetCenter - targetThickness / 2,
        targetCenter + targetThickness / 2,
      ),
      thickness: sourceThickness,
      x0,
      y0: sourceCenter,
      x1,
      y1: targetCenter,
    });
  }

  return {
    nodes: nodeLayouts,
    links: linkLayouts,
    layers: maxLayer + 1,
    hasCycle,
  };
}
