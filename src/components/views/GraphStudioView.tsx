/**
 * Graph Studio View
 * Dedicated workspace for state diagram exploration with split-screen and full-canvas modes.
 */

import React, { useState } from 'react';
import { Network, Split, Maximize2, Layers } from 'lucide-react';
import { useMachineStore } from '../../store/useMachineStore';
import { AutomataGraphCanvas } from '../graph/AutomataGraphCanvas';

export const GraphStudioView: React.FC = () => {
  const { activeMachine, conversionResult } = useMachineStore();
  const [viewMode, setViewMode] = useState<'SPLIT' | 'ORIGINAL' | 'CONVERTED'>('SPLIT');

  const convertedMachine = conversionResult?.convertedMachine;

  return (
    <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
      {/* Studio Header & View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Diagrams</h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
            State diagrams of both machines. Drag states to rearrange, scroll to zoom, and use the layout switch to
            reflow.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div role="group" aria-label="Which diagrams to show" className="flex items-center p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800">
          <button
            onClick={() => setViewMode('SPLIT')}
            disabled={!convertedMachine}
            aria-pressed={viewMode === 'SPLIT'}
            className={`px-3 py-1.5 rounded text-xs transition-colors disabled:opacity-40 ${
              viewMode === 'SPLIT'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Both
          </button>
          <button
            onClick={() => setViewMode('ORIGINAL')}
            aria-pressed={viewMode === 'ORIGINAL'}
            className={`px-3 py-1.5 rounded text-xs transition-colors disabled:opacity-40 ${
              viewMode === 'ORIGINAL'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Original only
          </button>
          <button
            onClick={() => setViewMode('CONVERTED')}
            disabled={!convertedMachine}
            aria-pressed={viewMode === 'CONVERTED'}
            className={`px-3 py-1.5 rounded text-xs transition-colors disabled:opacity-40 ${
              viewMode === 'CONVERTED'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Converted only
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      {viewMode === 'SPLIT' && convertedMachine ? (
        <div className="grid grid-cols-1 gap-5">
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Original {activeMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
            </span>
            <AutomataGraphCanvas
              machine={activeMachine}
              height="380px"
            />
          </div>
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Converted {convertedMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
            </span>
            <AutomataGraphCanvas
              machine={convertedMachine}
              height="460px"
            />
          </div>
        </div>
      ) : viewMode === 'ORIGINAL' || !convertedMachine ? (
        <div className="space-y-2">
          <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Original {activeMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
          </span>
          <AutomataGraphCanvas
            machine={activeMachine}
            height="680px"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Converted {convertedMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
          </span>
          <AutomataGraphCanvas
            machine={convertedMachine}
            height="680px"
          />
        </div>
      )}
    </div>
  );
};
