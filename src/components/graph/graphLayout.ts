/**
 * Graph Layout Engine
 * Calculates deterministic layouts using @dagrejs/dagre (LR and TB) and a circular layout.
 * Node diameters are shared with the node components so layout and rendering agree.
 */

import dagre from '@dagrejs/dagre';
import { Node, Edge } from '@xyflow/react';

export type LayoutDirection = 'LR' | 'TB' | 'CIRCULAR';

const MEALY_MIN_DIAMETER = 52;
const MOORE_MIN_DIAMETER = 68;

/** Circle diameter needed to fit a state's text (approx. 7.3px per mono glyph at 12–13px). */
export function getNodeDiameter(type: string | undefined, label: string, output?: string): number {
  const longest = Math.max(label.length, (output ?? '').length);
  const textWidth = longest * 7.4;
  if (type === 'mooreState') {
    return Math.round(Math.max(MOORE_MIN_DIAMETER, textWidth + 26));
  }
  return Math.round(Math.max(MEALY_MIN_DIAMETER, textWidth + 24));
}

function diameterOf(node: Node): number {
  const d = (node.data as { diameter?: number } | undefined)?.diameter;
  return typeof d === 'number' ? d : MEALY_MIN_DIAMETER;
}

/** Bounding box of laid-out nodes, padded for self-loops above states. */
export function layoutBounds(nodes: Node[]): { width: number; height: number } {
  if (nodes.length === 0) return { width: 1, height: 1 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const d = diameterOf(n);
    minX = Math.min(minX, n.position.x);
    minY = Math.min(minY, n.position.y - 50);
    maxX = Math.max(maxX, n.position.x + d);
    maxY = Math.max(maxY, n.position.y + d);
  }
  return { width: maxX - minX, height: maxY - minY };
}

/**
 * Choose between left-to-right and top-to-bottom layouts by whichever lets the
 * diagram be drawn larger inside a container of the given size.
 */
export function pickAutoDirection(
  nodes: Node[],
  edges: Edge[],
  containerWidth: number,
  containerHeight: number
): LayoutDirection {
  if (!containerWidth || !containerHeight) return 'LR';
  const fit = (dir: LayoutDirection) => {
    const b = layoutBounds(getLayoutedElements(nodes, edges, dir).nodes);
    // edges arc outward by up to ~100px; include that margin
    return Math.min(containerWidth / (b.width + 160), containerHeight / (b.height + 160));
  };
  // Prefer LR (reads like a textbook) unless TB is noticeably larger. The circular layout is
  // only offered manually: its chords cross in the middle, which makes arrows overlap.
  return fit('TB') > fit('LR') * 1.2 ? 'TB' : 'LR';
}

/** Rough on-screen size of an edge label such as "0/a, 1/b". */
export function edgeLabelSize(text: string): { width: number; height: number } {
  return { width: Math.max(14, text.length * 7.4 + 10), height: 20 };
}

/** Route computed by dagre for one edge, in the same coordinate space as node centres. */
export interface EdgeRoute {
  points: Array<{ x: number; y: number }>;
  label: { x: number; y: number };
  /** Centres of the endpoints when the route was computed (to detect dragged nodes). */
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: LayoutDirection = 'LR'
): { nodes: Node[]; edges: Edge[] } {
  if (nodes.length === 0) return { nodes, edges };

  if (direction === 'CIRCULAR') {
    const nodeCount = nodes.length;
    const maxD = Math.max(...nodes.map(diameterOf));
    const radius = nodeCount === 1 ? 0 : Math.max(140, (nodeCount * (maxD + 70)) / (2 * Math.PI));

    const layoutedNodes = nodes.map((node, index) => {
      const d = diameterOf(node);
      const angle = (2 * Math.PI * index) / nodeCount - Math.PI;
      return {
        ...node,
        position: {
          x: radius * Math.cos(angle) - d / 2,
          y: radius * Math.sin(angle) - d / 2,
        },
      };
    });

    return { nodes: layoutedNodes, edges };
  }

  const dagreGraph = new dagre.graphlib.Graph({ multigraph: false });
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({
    rankdir: direction,
    // Edge labels are laid out as real objects, so dagre keeps edges and labels apart.
    nodesep: 48,
    edgesep: 24,
    ranksep: 64,
    marginx: 40,
    marginy: 40,
  });

  // Reserve room for self-loops on the side they are drawn (above in LR, right in TB).
  const LOOP_SPACE = 70;
  const hasLoop = new Set(edges.filter((e) => e.source === e.target).map((e) => e.source));

  nodes.forEach((node) => {
    const d = diameterOf(node);
    const loop = hasLoop.has(node.id);
    dagreGraph.setNode(node.id, {
      width: d + (loop && direction === 'TB' ? LOOP_SPACE * 2 : 0),
      height: d + (loop && direction === 'LR' ? LOOP_SPACE * 2 : 0),
    });
  });

  edges.forEach((edge) => {
    if (edge.source === edge.target) return;
    const text = (edge.data as { labelText?: string } | undefined)?.labelText ?? '';
    const { width, height } = edgeLabelSize(text);
    dagreGraph.setEdge(edge.source, edge.target, { width, height, labelpos: 'c' });
  });

  dagre.layout(dagreGraph);

  const centres = new Map<string, { x: number; y: number }>();
  const layoutedNodes = nodes.map((node) => {
    const pos = dagreGraph.node(node.id);
    const d = diameterOf(node);
    centres.set(node.id, { x: pos.x, y: pos.y });
    return {
      ...node,
      position: { x: pos.x - d / 2, y: pos.y - d / 2 },
    };
  });

  const routedEdges = edges.map((edge) => {
    if (edge.source === edge.target) return edge;
    const e = dagreGraph.edge(edge.source, edge.target) as
      | { points?: Array<{ x: number; y: number }>; x?: number; y?: number }
      | undefined;
    if (!e?.points || e.x === undefined || e.y === undefined) return edge;
    const route: EdgeRoute = {
      points: e.points,
      label: { x: e.x, y: e.y },
      from: centres.get(edge.source)!,
      to: centres.get(edge.target)!,
    };
    return { ...edge, data: { ...edge.data, route } };
  });

  return { nodes: layoutedNodes, edges: routedEdges };
}
