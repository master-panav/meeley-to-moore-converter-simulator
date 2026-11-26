/**
 * Left Navigation Sidebar
 * Conversion direction, example picker, and the simulator's workflow:
 *   1 Machine → 2 Convert → 3 Simulate → 4 Verify, plus reference pages.
 */

import React from 'react';
import { LayoutGrid, Network, Table, BookOpen } from 'lucide-react';
import clsx from 'clsx';
import { useMachineStore, ViewType } from '../../store/useMachineStore';
import { ALL_PRESETS } from '../../core/presets';

type Direction = 'MEALY' | 'MOORE';

const DIRECTION_EXAMPLE: Record<Direction, string> = { MEALY: 'EX-01', MOORE: 'EX-02' };

interface WorkflowItem {
  label: string;
  hint: string;
  views: ViewType[];
}

interface RefItem {
  id: ViewType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const refItems: RefItem[] = [
  { id: 'dashboard', label: 'Overview & examples', icon: LayoutGrid },
  { id: 'graph', label: 'Diagrams', icon: Network },
  { id: 'tables', label: 'Transition tables', icon: Table },
  { id: 'docs', label: 'Theory notes', icon: BookOpen },
];

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-3 pt-4 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">{children}</div>
);

export const Sidebar: React.FC = () => {
  const { currentView, setView, activeMachine, loadPreset } = useMachineStore();
  const direction: Direction = activeMachine.type;
  const convertView: ViewType = direction === 'MEALY' ? 'mealy-to-moore' : 'moore-to-mealy';

  const workflow: WorkflowItem[] = [
    { label: 'Machine', hint: 'Define states and transitions', views: ['editor'] },
    { label: 'Convert', hint: 'Step through the construction', views: ['mealy-to-moore', 'moore-to-mealy'] },
    { label: 'Simulate', hint: 'Run an input string on both', views: ['simulator'] },
    { label: 'Verify', hint: 'Compare outputs on many strings', views: ['equivalence'] },
  ];

  const chooseDirection = (next: Direction) => {
    if (next === direction) return;
    const isCustom = activeMachine.id.startsWith('custom-');
    if (
      isCustom &&
      !window.confirm(
        `Switching to ${next === 'MEALY' ? 'Mealy → Moore' : 'Moore → Mealy'} loads example ${DIRECTION_EXAMPLE[next]} and replaces your current machine. Continue?`
      )
    ) {
      return;
    }
    loadPreset(DIRECTION_EXAMPLE[next]);
    if (currentView === 'mealy-to-moore' || currentView === 'moore-to-mealy') {
      setView(next === 'MEALY' ? 'mealy-to-moore' : 'moore-to-mealy');
    }
  };

  const examples = ALL_PRESETS.filter((p) => p.id.startsWith('EX-'));
  const mealyFixtures = ALL_PRESETS.filter((p) => p.id.startsWith('MM-'));
  const mooreFixtures = ALL_PRESETS.filter((p) => p.id.startsWith('MoM-'));
  const isPreset = ALL_PRESETS.some((p) => p.id === activeMachine.id);

  return (
    <aside className="w-60 flex-shrink-0 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen select-none">
      {/* Brand */}
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800">
        <span className="font-mono text-[13px] font-semibold text-slate-900 dark:text-white tracking-tight">
          Mealy ↔ Moore
        </span>
        <span className="text-[11px] text-slate-400">CSET302 · Topic 14</span>
      </div>

      <div className="px-3 pt-4 space-y-3">
        {/* Direction */}
        <div>
          <div className="px-1 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">Conversion</div>
          <div
            role="radiogroup"
            aria-label="Conversion direction"
            className="grid grid-cols-2 p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800"
          >
            {(['MEALY', 'MOORE'] as Direction[]).map((d) => (
              <button
                key={d}
                role="radio"
                aria-checked={direction === d}
                onClick={() => chooseDirection(d)}
                className={clsx(
                  'py-1.5 rounded text-xs transition-colors',
                  direction === d
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {d === 'MEALY' ? 'Mealy → Moore' : 'Moore → Mealy'}
              </button>
            ))}
          </div>
        </div>

        {/* Example picker */}
        <div>
          <label
            htmlFor="example-select"
            className="block px-1 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500"
          >
            Example machine
          </label>
          <select
            id="example-select"
            value={isPreset ? activeMachine.id : ''}
            onChange={(e) => {
              const id = e.target.value;
              if (!id) return;
              loadPreset(id);
              const preset = ALL_PRESETS.find((p) => p.id === id);
              if (preset && (currentView === 'mealy-to-moore' || currentView === 'moore-to-mealy')) {
                setView(preset.type === 'MEALY' ? 'mealy-to-moore' : 'moore-to-mealy');
              }
            }}
            className="w-full text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {!isPreset && <option value="">Custom machine</option>}
            <optgroup label="Walkthrough examples">
              {examples.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.type === 'MEALY' ? 'Mealy' : 'Moore'}
                </option>
              ))}
            </optgroup>
            <optgroup label="Mealy → Moore test cases">
              {mealyFixtures.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Moore → Mealy test cases">
              {mooreFixtures.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        <SectionLabel>Workflow</SectionLabel>
        <ol className="space-y-0.5">
          {workflow.map((item, idx) => {
            const isActive = item.views.includes(currentView);
            const target = item.label === 'Convert' ? convertView : item.views[0];
            return (
              <li key={item.label}>
                <button
                  onClick={() => setView(target)}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(
                    'w-full flex items-start gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors',
                    isActive
                      ? 'bg-white dark:bg-slate-800 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
                      : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                  )}
                >
                  <span
                    className={clsx(
                      'mt-px w-5 h-5 shrink-0 rounded-full grid place-items-center text-[11px] font-semibold tabular-nums',
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={clsx(
                        'block text-[13px] leading-5',
                        isActive ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[11px] leading-4 text-slate-400 dark:text-slate-500">{item.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <SectionLabel>Reference</SectionLabel>
        <ul className="space-y-0.5">
          {refItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(
                    'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors',
                    isActive
                      ? 'bg-white dark:bg-slate-800 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 font-semibold text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  <Icon className={clsx('w-4 h-4', isActive ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400')} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
