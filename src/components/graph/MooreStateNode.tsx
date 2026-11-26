/**
 * Custom React Flow Node for Moore Machine States
 * Textbook notation: a circle split by a thin rule — state name above, its output λ(q) below.
 * The pre-input marker ⊥ is rendered in amber so the dedicated initial state stands out.
 */

import React from 'react';
import { NodeProps } from '@xyflow/react';
import clsx from 'clsx';
import { NO_OUTPUT_MARKER } from '../../core/types';
import { CentreHandles, InitialArrow, NodeEmphasis, nodeShellClass } from './MealyStateNode';

export interface MooreNodeData {
  label: string;
  output: string;
  isInitial: boolean;
  diameter: number;
  emphasis?: NodeEmphasis;
}

export const MooreStateNode: React.FC<NodeProps> = ({ data }) => {
  const { label, output, isInitial, diameter, emphasis } = data as unknown as MooreNodeData;
  const isPreInputMarker = output === NO_OUTPUT_MARKER;

  return (
    <div
      style={{ width: diameter, height: diameter }}
      className={nodeShellClass(emphasis)}
      title={`State ${label}, output λ = ${output}${isInitial ? ' (initial)' : ''}`}
    >
      <CentreHandles />
      {isInitial && <InitialArrow emphasis={emphasis} />}
      <span className="font-mono text-[12px] font-semibold text-slate-900 dark:text-slate-100 leading-none">
        {label}
      </span>
      <span className="my-[5px] h-px w-[62%] bg-slate-300 dark:bg-slate-600" />
      <span
        className={clsx(
          'font-mono text-[12px] font-semibold leading-none',
          isPreInputMarker ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-300'
        )}
      >
        {output}
      </span>
    </div>
  );
};
