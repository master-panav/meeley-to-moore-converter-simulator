/**
 * Custom React Flow Node for Mealy Machine States
 * Plain circular state (textbook notation). The initial state receives an
 * incoming arrow from the left; outputs live on the transitions, not the node.
 */

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import clsx from 'clsx';

export type NodeEmphasis = 'none' | 'active' | 'new' | 'dimmed';

export interface MealyNodeData {
  label: string;
  isInitial: boolean;
  diameter: number;
  emphasis?: NodeEmphasis;
}

/** Hidden centre handles: edges are drawn as floating edges against the circle boundary. */
export const CentreHandles: React.FC = () => (
  <>
    <Handle
      type="target"
      position={Position.Top}
      style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}
    />
    <Handle
      type="source"
      position={Position.Top}
      style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}
    />
  </>
);

/** Textbook start marker: an arrow coming in from the left, labelled "start". */
export const InitialArrow: React.FC<{ emphasis?: NodeEmphasis }> = ({ emphasis }) => (
  <div
    className={clsx(
      'absolute top-1/2 right-full mr-px -translate-y-1/2 flex flex-col items-start pointer-events-none',
      emphasis === 'dimmed' && 'opacity-30'
    )}
    aria-hidden="true"
  >
    <span className="absolute -top-[15px] left-0.5 font-sans text-[11px] leading-none text-slate-500 dark:text-slate-400">
      start
    </span>
    <svg width="46" height="12" viewBox="0 0 46 12">
      <line x1="0" y1="6" x2="37" y2="6" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.5" />
      <path d="M36 1.5 L45 6 L36 10.5 Z" className="fill-slate-700 dark:fill-slate-300" />
    </svg>
  </div>
);

export function nodeShellClass(emphasis: NodeEmphasis | undefined) {
  return clsx(
    'relative rounded-full flex flex-col items-center justify-center select-none',
    'transition-[background-color,border-color,opacity,box-shadow] duration-200',
    emphasis === 'active'
      ? 'border-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-950 dark:border-indigo-400 shadow-[0_0_0_4px_rgba(75,85,184,0.14)]'
      : emphasis === 'new'
      ? 'border-2 border-amber-500 bg-amber-50 dark:bg-amber-950/60 shadow-[0_0_0_4px_rgba(245,158,11,0.14)]'
      : 'border-[1.5px] border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-900',
    emphasis === 'dimmed' && 'opacity-25'
  );
}

export const MealyStateNode: React.FC<NodeProps> = ({ data }) => {
  const { label, isInitial, diameter, emphasis } = data as unknown as MealyNodeData;

  return (
    <div
      style={{ width: diameter, height: diameter }}
      className={nodeShellClass(emphasis)}
      title={`State ${label}${isInitial ? ' (initial)' : ''}`}
    >
      <CentreHandles />
      {isInitial && <InitialArrow emphasis={emphasis} />}
      <span className="font-mono text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-none">
        {label}
      </span>
    </div>
  );
};
