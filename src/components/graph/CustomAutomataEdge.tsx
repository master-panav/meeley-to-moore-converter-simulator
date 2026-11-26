/**
 * Custom Directed Graph Edge for Automata Transitions
 *
 * Floating edges: endpoints are computed on the circle boundary of each state,
 * so arrows meet states at the correct angle regardless of layout direction.
 *
 *  - Edges between two distinct states follow the route computed by the layout engine
 *    (dagre), which reserves space for every label so edges and labels do not overlap.
 *    If a state is dragged away from its laid-out position, the edge falls back to an arc
 *    bending left of its direction of travel (so p→q and q→p still separate).
 *  - Self-loops are drawn as a loop sitting on top of the state.
 *  - Parallel transitions between the same pair are bundled into one comma-separated label
 *    (Mealy: "input/output", Moore: "input").
 */

import React, { useEffect, useRef } from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, useInternalNode, InternalNode } from '@xyflow/react';
import clsx from 'clsx';
import type { EdgeRoute } from './graphLayout';

export interface TransitionBadgeItem {
  input: string;
  output?: string | null;
  isActive?: boolean;
}

export type EdgeEmphasis = 'none' | 'active' | 'dimmed';

export interface CustomEdgeData {
  transitions: TransitionBadgeItem[];
  emphasis?: EdgeEmphasis;
  /** Direction (radians, screen coords) in which a self-loop points. Default: straight up. */
  loopAngle?: number;
  /** Non-overlapping route from the layout engine (used while states stay where they were laid out). */
  route?: EdgeRoute;
  /** When set on an active edge, a token travels along it; a new value restarts the animation. */
  animateKey?: number;
  /** Attachment angles on the source/target circles, spread apart by the layout. */
  srcAngle?: number;
  tgtAngle?: number;
  animateMs?: number;
}

/** Smooth curve through the given points (Catmull-Rom converted to cubic Béziers). */
function smoothPath(pts: Pt[]): string {
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A dot that travels once along `path` (restarted by changing the React key). */
const TravellingToken: React.FC<{ path: string; ms: number }> = ({ path, ms }) => {
  const ref = useRef<SVGAnimateMotionElement>(null);
  useEffect(() => {
    // SVG animations are timed from document load; start this one explicitly now.
    try {
      ref.current?.beginElement();
    } catch {
      /* animation unsupported: the static highlight is still shown */
    }
  }, []);
  return (
    <circle r={5} fill="#4b55b8" stroke="white" strokeWidth={1.5}>
      <animateMotion ref={ref} dur={`${ms}ms`} path={path} begin="indefinite" fill="freeze" calcMode="spline"
        keyTimes="0;1" keySplines="0.4 0 0.2 1" />
    </circle>
  );
};

type Pt = { x: number; y: number };

function geometry(node: InternalNode): { c: Pt; r: number } {
  const w = node.measured?.width ?? 56;
  const h = node.measured?.height ?? 56;
  const p = node.internals.positionAbsolute;
  return { c: { x: p.x + w / 2, y: p.y + h / 2 }, r: Math.min(w, h) / 2 };
}

const unit = (from: Pt, to: Pt): Pt => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
};

const ARROW_GAP = 1.5; // keep the arrow tip just outside the state's border

export const CustomAutomataEdge: React.FC<EdgeProps> = ({ id, source, target, markerEnd, data }) => {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);
  if (!sourceNode || !targetNode) return null;

  const edgeData = data as unknown as CustomEdgeData | undefined;
  const transitions = edgeData?.transitions || [];
  const emphasis: EdgeEmphasis = edgeData?.emphasis ?? 'none';

  const s = geometry(sourceNode);
  const t = geometry(targetNode);

  let edgePath: string;
  let labelX: number;
  let labelY: number;
  let labelAnchor = 'translate(-50%, -50%)';

  if (source === target) {
    // Self-loop pointing away from the rest of the diagram (default: on top of the state).
    const { c, r } = s;
    const spread = (32 * Math.PI) / 180;
    const up = edgeData?.loopAngle ?? -Math.PI / 2;
    const p1 = { x: c.x + r * Math.cos(up - spread), y: c.y + r * Math.sin(up - spread) };
    const p2 = {
      x: c.x + (r + ARROW_GAP) * Math.cos(up + spread),
      y: c.y + (r + ARROW_GAP) * Math.sin(up + spread),
    };
    const reach = r + 62;
    const fan = (24 * Math.PI) / 180;
    const c1 = { x: c.x + reach * Math.cos(up - fan), y: c.y + reach * Math.sin(up - fan) };
    const c2 = { x: c.x + reach * Math.cos(up + fan), y: c.y + reach * Math.sin(up + fan) };
    edgePath = `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    // Apex of the cubic at t = 0.5
    labelX = 0.125 * p1.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * p2.x;
    labelY = 0.125 * p1.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * p2.y;
    // Push the label just beyond the loop's apex, on the side the loop points to.
    const ax = Math.cos(up);
    const ay = Math.sin(up);
    labelX += ax * 4;
    labelY += ay * 4;
    labelAnchor = `translate(${-50 + ax * 50}%, ${-50 + ay * 50}%)`;
  } else if (
    edgeData?.route &&
    Math.hypot(edgeData.route.from.x - s.c.x, edgeData.route.from.y - s.c.y) < 2 &&
    Math.hypot(edgeData.route.to.x - t.c.x, edgeData.route.to.y - t.c.y) < 2
  ) {
    // Route from the layout engine: edges and labels were placed so they don't overlap.
    // Drop route points hugging either state; snapping the ends onto the circle would otherwise
    // make the curve double back into a small hook.
    const lbl = edgeData.route.label;
    const farFromStates = (p: Pt) =>
      Math.hypot(p.x - s.c.x, p.y - s.c.y) > s.r + 36 && Math.hypot(p.x - t.c.x, p.y - t.c.y) > t.r + 36;
    const inner = edgeData.route.points.slice(1, -1).filter(farFromStates);
    const firstTowards = inner[0] ?? t.c;
    const lastFrom = inner[inner.length - 1] ?? s.c;
    // Use the attachment angles assigned by the layout (so arrows don't share a point), if any.
    const u1 =
      edgeData.srcAngle !== undefined ? { x: Math.cos(edgeData.srcAngle), y: Math.sin(edgeData.srcAngle) } : unit(s.c, firstTowards);
    const u2 =
      edgeData.tgtAngle !== undefined ? { x: Math.cos(edgeData.tgtAngle), y: Math.sin(edgeData.tgtAngle) } : unit(t.c, lastFrom);
    const start = { x: s.c.x + u1.x * s.r, y: s.c.y + u1.y * s.r };
    const end = { x: t.c.x + u2.x * (t.r + ARROW_GAP), y: t.c.y + u2.y * (t.r + ARROW_GAP) };
    edgePath = smoothPath([start, ...inner, end]);
    if (farFromStates(lbl)) {
      labelX = lbl.x;
      labelY = lbl.y;
    } else {
      // Label point hugged a state and was dropped from the curve: put the label on the curve instead.
      const all = [start, ...inner, end];
      const mid = all.length % 2 === 1
        ? all[(all.length - 1) / 2]
        : { x: (all[all.length / 2 - 1].x + all[all.length / 2].x) / 2, y: (all[all.length / 2 - 1].y + all[all.length / 2].y) / 2 };
      labelX = mid.x;
      labelY = mid.y;
    }
  } else {
    // States were dragged (or circular layout): fall back to an arc bending left of travel.
    const dx = t.c.x - s.c.x;
    const dy = t.c.y - s.c.y;
    const dist = Math.hypot(dx, dy) || 1;
    // Normal pointing to the left of the direction of travel (screen coordinates).
    const nx = dy / dist;
    const ny = -dx / dist;
    // Bend grows with distance so long edges clear any state sitting between the endpoints.
    const bend = Math.min(Math.max(dist * 0.16, 18), 96);
    const mid = { x: (s.c.x + t.c.x) / 2, y: (s.c.y + t.c.y) / 2 };
    const ctrl = { x: mid.x + nx * bend * 2, y: mid.y + ny * bend * 2 };

    const u1 = unit(s.c, ctrl);
    const u2 = unit(t.c, ctrl);
    const start = { x: s.c.x + u1.x * s.r, y: s.c.y + u1.y * s.r };
    const end = { x: t.c.x + u2.x * (t.r + ARROW_GAP), y: t.c.y + u2.y * (t.r + ARROW_GAP) };

    edgePath = `M ${start.x} ${start.y} Q ${ctrl.x} ${ctrl.y} ${end.x} ${end.y}`;
    labelX = 0.25 * start.x + 0.5 * ctrl.x + 0.25 * end.x;
    labelY = 0.25 * start.y + 0.5 * ctrl.y + 0.25 * end.y;
  }

  const isMealyLabel = transitions.some((tr) => tr.output !== undefined && tr.output !== null);

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: emphasis === 'active' ? '#4b55b8' : '#64748b',
          strokeWidth: emphasis === 'active' ? 2.25 : 1.25,
          opacity: emphasis === 'dimmed' ? 0.18 : 1,
          transition: 'stroke 200ms, stroke-width 200ms, opacity 200ms',
        }}
      />
      {emphasis === 'active' && edgeData?.animateKey !== undefined && !prefersReducedMotion() && (
        <TravellingToken key={edgeData.animateKey} path={edgePath} ms={edgeData.animateMs ?? 500} />
      )}

      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `${labelAnchor} translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'none',
          }}
          className={clsx(
            'nodrag nopan px-1 py-px rounded font-mono text-[12px] leading-[1.35] whitespace-nowrap select-none',
            'transition-[background-color,opacity] duration-200',
            emphasis === 'active'
              ? 'bg-indigo-600 text-white'
              : 'bg-white/90 text-slate-700 dark:bg-slate-900/90 dark:text-slate-200',
            emphasis === 'dimmed' && 'opacity-25'
          )}
        >
          {transitions.map((tr, idx) => (
            <React.Fragment key={`${tr.input}-${idx}`}>
              {idx > 0 && <span className="opacity-60">, </span>}
              <span className={clsx(tr.isActive && emphasis !== 'active' && 'underline')}>{tr.input}</span>
              {isMealyLabel && (
                <>
                  <span className="opacity-60">/</span>
                  <span
                    className={clsx(
                      'font-semibold',
                      emphasis === 'active' ? 'text-white' : 'text-indigo-600 dark:text-indigo-300'
                    )}
                  >
                    {tr.output}
                  </span>
                </>
              )}
            </React.Fragment>
          ))}
        </div>
      </EdgeLabelRenderer>
    </>
  );
};
