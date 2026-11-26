/**
 * Overview
 * What the simulator does, the two conversion directions, the workflow, and the example library.
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { ALL_PRESETS } from '../../core/presets';
import { AutomatonMachine } from '../../core/types';

const DirectionCard: React.FC<{
  title: string;
  rule: React.ReactNode;
  body: string;
  exampleId: string;
  onStart: () => void;
  active: boolean;
}> = ({ title, rule, body, exampleId, onStart, active }) => (
  <div
    className={clsx(
      'p-5 rounded-lg border bg-white dark:bg-slate-900 flex flex-col',
      active ? 'border-slate-300 dark:border-slate-600' : 'border-slate-200 dark:border-slate-800'
    )}
  >
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
      {active && <span className="text-[11px] text-slate-400">current</span>}
    </div>
    <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{body}</p>
    <div className="mt-3 px-3 py-2 rounded-md bg-slate-50 dark:bg-slate-800/60 font-mono text-[12px] text-slate-700 dark:text-slate-200">
      {rule}
    </div>
    <button
      onClick={onStart}
      className="mt-4 self-start inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-medium transition-colors"
    >
      Open example {exampleId}
      <ArrowRight className="w-3.5 h-3.5" />
    </button>
  </div>
);

const STEPS = [
  { n: 1, title: 'Machine', text: 'Pick an example or define states, alphabets and transitions.' },
  { n: 2, title: 'Convert', text: 'Step through the construction and watch the new machine being built.' },
  { n: 3, title: 'Simulate', text: 'Run one input string on both machines side by side.' },
  { n: 4, title: 'Verify', text: 'Compare outputs on every string up to a chosen length.' },
];

export const DashboardView: React.FC = () => {
  const { activeMachine, loadPreset, setView } = useMachineStore();

  const open = (preset: AutomatonMachine) => {
    loadPreset(preset.id);
    setView(preset.type === 'MEALY' ? 'mealy-to-moore' : 'moore-to-mealy');
  };

  const groups: Array<{ title: string; items: AutomatonMachine[] }> = [
    { title: 'Walkthrough examples', items: ALL_PRESETS.filter((p) => p.id.startsWith('EX-')) },
    { title: 'Mealy → Moore test cases', items: ALL_PRESETS.filter((p) => p.id.startsWith('MM-')) },
    { title: 'Moore → Mealy test cases', items: ALL_PRESETS.filter((p) => p.id.startsWith('MoM-')) },
  ];

  return (
    <div className="px-8 py-8 max-w-5xl mx-auto space-y-10">
      {/* Intro */}
      <section className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Mealy ↔ Moore conversion
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          A Mealy machine produces output on its <em>transitions</em>; a Moore machine produces output in its{' '}
          <em>states</em>. This simulator converts one into the other, shows every step of the construction, and
          checks that both machines produce the same output for the same input.
        </p>
      </section>

      {/* Directions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DirectionCard
          title="Mealy → Moore"
          active={activeMachine.type === 'MEALY'}
          body="Each state is split by the output on its incoming transitions. A new start state (q0, ⊥) is added so the Moore machine emits nothing before reading input."
          rule={
            <>
              q —a/o→ p &nbsp;becomes&nbsp; (q, ·) —a→ (p, o), &nbsp;λ'(p, o) = o
            </>
          }
          exampleId="EX-01"
          onStart={() => open(ALL_PRESETS.find((p) => p.id === 'EX-01')!)}
        />
        <DirectionCard
          title="Moore → Mealy"
          active={activeMachine.type === 'MOORE'}
          body="States stay the same. Each transition takes the output of the state it leads to. The Moore start output λ(q0) has no Mealy counterpart and is kept aside."
          rule={<>λ'(q, a) = λ(δ(q, a))</>}
          exampleId="EX-02"
          onStart={() => open(ALL_PRESETS.find((p) => p.id === 'EX-02')!)}
        />
      </section>

      {/* Workflow */}
      <section>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">How to use it</h2>
        <ol className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-4">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 grid place-items-center text-[11px] font-semibold">
                  {s.n}
                </span>
                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">{s.title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Example library */}
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Examples</h2>
          <span className="text-xs text-slate-400">{ALL_PRESETS.length} verified machines</span>
        </div>

        <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pl-4 pr-2 font-medium w-20">ID</th>
                <th className="py-2 px-2 font-medium">Machine</th>
                <th className="py-2 px-2 font-medium w-20">Type</th>
                <th className="py-2 px-2 font-medium w-24 text-right">States</th>
                <th className="py-2 pl-2 pr-4 w-24" />
              </tr>
            </thead>
            {groups.map((g) => (
              <tbody key={g.title}>
                <tr>
                  <td
                    colSpan={5}
                    className="pt-4 pb-1.5 pl-4 text-[11px] font-medium text-slate-400 dark:text-slate-500 bg-slate-50/60 dark:bg-slate-800/30"
                  >
                    {g.title}
                  </td>
                </tr>
                {g.items.map((p) => {
                  const isCurrent = p.id === activeMachine.id;
                  return (
                    <tr
                      key={p.id}
                      className={clsx(
                        'border-t border-slate-100 dark:border-slate-800/80 group',
                        isCurrent ? 'bg-indigo-50/50 dark:bg-indigo-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      )}
                    >
                      <td className="py-2 pl-4 pr-2 font-mono text-xs text-slate-500">{p.id}</td>
                      <td className="py-2 px-2 text-slate-800 dark:text-slate-200">
                        {p.name.replace(/^EX-0\d:\s*/, '')}
                      </td>
                      <td className="py-2 px-2 text-xs text-slate-500">{p.type === 'MEALY' ? 'Mealy' : 'Moore'}</td>
                      <td className="py-2 px-2 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {p.states.length}
                      </td>
                      <td className="py-1.5 pl-2 pr-4 text-right">
                        {isCurrent ? (
                          <span className="text-xs text-slate-400">loaded</span>
                        ) : (
                          <button
                            onClick={() => open(p)}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:underline"
                          >
                            Open
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      </section>
    </div>
  );
};
