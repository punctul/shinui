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
  if (nodes.length === 0 || bounds.width <= 0 || bounds.height <= 0) {
    return EMPTY_LAYOUT;
  }

  const nodeWidth = Math.max(1, options.nodeWidth ?? 14);
  const nodePadding = Math.max(0, options.nodePadding ?? 8);

  const nodeById = new Map<string, SankeyNodeInput>();
  for (const node of nodes) {
    if (!nodeById.has(node.id)) nodeById.set(node.id, node);
  }

  const incoming = new Map<string, SankeyLinkInput[]>();
  const outgoing = new Map<string, SankeyLinkInput[]>();
  for (const id of nodeById.keys()) {
    incoming.set(id, []);
    outgoing.set(id, []);
  }

  const validLinks = links.filter((link) => {
    if (!Number.isFinite(link.value) || link.value <= 0) return false;
    if (link.source === link.target) return false;
    return nodeById.has(link.source) && nodeById.has(link.target);
  });

  const indegree = new Map<string, number>();
  for (const id of nodeById.keys()) indegree.set(id, 0);

  for (const link of validLinks) {
    outgoing.get(link.source)?.push(link);
    incoming.get(link.target)?.push(link);
    indegree.set(link.target, (indegree.get(link.target) ?? 0) + 1);
  }

  // Longest-path layering via Kahn's algorithm.
  const layer = new Map<string, number>();
  for (const id of nodeById.keys()) layer.set(id, 0);

  const queue = [...nodeById.keys()].filter((id) => (indegree.get(id) ?? 0) === 0);
  const processed = new Set<string>();
  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor]!;
    cursor += 1;
    processed.add(id);

    for (const link of outgoing.get(id) ?? []) {
      const nextLayer = (layer.get(id) ?? 0) + 1;
      if (nextLayer > (layer.get(link.target) ?? 0)) {
        layer.set(link.target, nextLayer);
      }
      const remaining = (indegree.get(link.target) ?? 0) - 1;
      indegree.set(link.target, remaining);
      if (remaining === 0) queue.push(link.target);
    }
  }

  const hasCycle = processed.size < nodeById.size;
  if (hasCycle) {
    // Assign cycle nodes after any already-layered parents; remaining backward
    // links are filtered below instead of producing crossing ribbons.
    for (const id of nodeById.keys()) {
      if (processed.has(id)) continue;
      let next = layer.get(id) ?? 0;
      for (const link of incoming.get(id) ?? []) {
        next = Math.max(next, (layer.get(link.source) ?? 0) + 1);
      }
      layer.set(id, next);
    }
  }

  const incomingValues = new Map<string, number>();
  const outgoingValues = new Map<string, number>();
  for (const id of nodeById.keys()) {
    incomingValues.set(id, 0);
    outgoingValues.set(id, 0);
  }
  for (const link of validLinks) {
    outgoingValues.set(link.source, (outgoingValues.get(link.source) ?? 0) + link.value);
    incomingValues.set(link.target, (incomingValues.get(link.target) ?? 0) + link.value);
  }

  const values = new Map<string, number>();
  for (const id of nodeById.keys()) {
    // A node's thickness follows the larger of its inbound/outbound flow so a
    // pass-through node does not render twice as tall as its neighbours.
    values.set(id, Math.max(incomingValues.get(id) ?? 0, outgoingValues.get(id) ?? 0));
  }

  const byLayer = new Map<number, SankeyNodeInput[]>();
  for (const node of nodeById.values()) {
    if ((values.get(node.id) ?? 0) <= 0) continue;
    const nodeLayer = layer.get(node.id) ?? 0;
    const group = byLayer.get(nodeLayer) ?? [];
    group.push(node);
    byLayer.set(nodeLayer, group);
  }

  if (byLayer.size === 0) return { ...EMPTY_LAYOUT, hasCycle };

  let maxLayer = 0;
  for (const nodeLayer of byLayer.keys()) {
    if (nodeLayer > maxLayer) maxLayer = nodeLayer;
  }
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

  const layeredLinks = validLinks.filter((link) => {
    const sourceNode = layoutById.get(link.source);
    const targetNode = layoutById.get(link.target);
    return (
      sourceNode !== undefined && targetNode !== undefined && sourceNode.layer < targetNode.layer
    );
  });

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
