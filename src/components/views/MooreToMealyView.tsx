/**
 * Moore → Mealy Conversion
 * Step-by-step destination-output projection λ'(q, a) = λ(δ(q, a)) with side-by-side diagrams.
 * States are unchanged (Q' = Q); transitions appear in the converted diagram as they are projected.
 */

import React, { useEffect, useMemo } from 'react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { MooreToMealyResult } from '../../core/types';
import { StepDebuggerBar, conversionProgress } from '../common/StepDebuggerBar';
import { AutomataGraphCanvas } from '../graph/AutomataGraphCanvas';
import { Card, DiagramLegend, NotConvertible, PageHeader, tdClass, thClass } from '../common/ui';

export const MooreToMealyView: React.FC = () => {
  const {
    activeMachine,
    conversionResult,
    mooreToMealyPruneUnreachable,
    setMooreToMealyPruneUnreachable,
    currentStepIndex,
    isPlaying,
    speedMs,
    nextStep,
    prevStep,
    resetSteps,
    goToStep,
    togglePlay,
    setSpeed,
    setView,
  } = useMachineStore();

  // This page only applies to Moore machines; send Mealy machines to the other direction.
  useEffect(() => {
    if (activeMachine.type !== 'MOORE') setView('mealy-to-moore');
  }, [activeMachine.type, setView]);

  const result = conversionResult as MooreToMealyResult | null;
  const valid = !!result && result.direction === 'MOORE_TO_MEALY';

  const progress = useMemo(
    () => (valid ? conversionProgress(result!.steps, currentStepIndex) : null),
    [valid, result, currentStepIndex]
  );

  if (activeMachine.type !== 'MOORE') return null;
  if (!valid || !progress) {
    return <NotConvertible onFix={() => setView('editor')} />;
  }

  const r = result!;
  const currentStep = r.steps[currentStepIndex];
  const isProjection = currentStep?.type === 'PROJECT_TRANSITION_OUTPUT';
  const activeOrigEdge = currentStep?.highlightOriginalEdges?.[0];
  const activeConvertedEdge = currentStep?.highlightConvertedEdges?.[0];
  const activeOrigState = isProjection
    ? currentStep.highlightOriginalStates[1] // destination: its output is what gets copied
    : currentStep?.type === 'CAPTURE_INITIAL_OUTPUT'
    ? r.originalMachine.initialState
    : undefined;

  return (
    <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
      <PageHeader
        title="Convert Moore → Mealy"
        description={
          <>
            The states stay the same. Each transition <span className="font-mono">q —a→ p</span> takes the output of the
            state it enters: <span className="font-mono">λ'(q, a) = λ(p)</span>.
          </>
        }
      >
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={mooreToMealyPruneUnreachable}
            onChange={(e) => setMooreToMealyPruneUnreachable(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Remove unreachable states
        </label>
      </PageHeader>

      {/* The one subtle point of this direction */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 text-[13px] leading-relaxed">
        <span className="font-mono font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
          λ({r.originalMachine.initialState}) = {r.preInputInitialOutput}
        </span>
        <p className="text-slate-600 dark:text-slate-300">
          The Moore machine emits this before reading any input. A Mealy machine only emits on transitions, so this
          first symbol has no place in the converted machine. Output comparison therefore drops it and compares the
          remaining outputs (see Verify).
        </p>
      </div>

      <StepDebuggerBar
        steps={r.steps}
        currentStepIndex={currentStepIndex}
        isPlaying={isPlaying}
        speedMs={speedMs}
        onNext={nextStep}
        onPrev={prevStep}
        onReset={resetSteps}
        onGoToStep={goToStep}
        onTogglePlay={togglePlay}
        onSpeedChange={setSpeed}
      />

      <div className="grid grid-cols-1 gap-5">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">Original Moore machine</h2>
            <span className="text-[11px] text-slate-400 tabular-nums">{r.originalMachine.states.length} states</span>
          </div>
          <AutomataGraphCanvas
            machine={r.originalMachine}
            activeState={activeOrigState}
            activeEdge={activeOrigEdge}
            height="360px"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">Converted Mealy machine</h2>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {progress.builtEdges ? `${progress.builtEdges.length} of ${r.projectionRows.length} transitions` : `${r.convertedMachine.states.length} states`}
            </span>
          </div>
          <AutomataGraphCanvas
            machine={r.convertedMachine}
            activeEdge={activeConvertedEdge}
            builtEdges={progress.builtEdges}
            height="360px"
          />
        </div>
      </div>
      <DiagramLegend showBuildState />

      <Card title="Output projection, transition by transition" meta={`${r.projectionRows.length} transitions`}>
        <div className="max-h-[360px] overflow-y-auto">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-white dark:bg-slate-900">
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className={thClass}>From q</th>
                <th className={thClass}>Input a</th>
                <th className={thClass}>To p = δ(q, a)</th>
                <th className={thClass}>λ(p)</th>
                <th className={thClass}>λ(q) — not used</th>
                <th className={thClass}>Mealy transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {r.projectionRows.map((row, idx) => {
                const sourceOutput = r.originalMachine.stateOutputs?.[row.sourceState] ?? '';
                const isCurrent =
                  !!activeOrigEdge &&
                  activeOrigEdge.from === row.sourceState &&
                  activeOrigEdge.input === row.inputSymbol &&
                  activeOrigEdge.to === row.destinationState;
                const built =
                  !progress.builtEdges ||
                  progress.builtEdges.some(
                    (e) => e.from === row.sourceState && e.input === row.inputSymbol && e.to === row.destinationState
                  );

                return (
                  <tr
                    key={idx}
                    className={clsx(
                      'transition-[background-color,opacity]',
                      isCurrent && 'bg-indigo-50/70 dark:bg-indigo-950/40',
                      !built && 'opacity-35'
                    )}
                  >
                    <td className={clsx(tdClass, 'font-semibold text-slate-900 dark:text-white')}>{row.sourceState}</td>
                    <td className={clsx(tdClass, 'text-slate-700 dark:text-slate-300')}>{row.inputSymbol}</td>
                    <td className={clsx(tdClass, 'font-semibold text-slate-900 dark:text-white')}>{row.destinationState}</td>
                    <td className={clsx(tdClass, 'font-semibold text-indigo-600 dark:text-indigo-300')}>
                      {row.destinationStateOutput}
                    </td>
                    <td className={clsx(tdClass, 'text-slate-400')}>{sourceOutput}</td>
                    <td className={clsx(tdClass, 'text-slate-700 dark:text-slate-200')}>
                      {row.sourceState} —{row.inputSymbol}/
                      <span className="text-indigo-600 dark:text-indigo-300 font-semibold">{row.destinationStateOutput}</span>→{' '}
                      {row.destinationState}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">Why the destination’s output?</span> On
          reading <span className="font-mono">a</span> the Moore machine enters <span className="font-mono">p</span> and
          emits <span className="font-mono">λ(p)</span>. Using the source output <span className="font-mono">λ(q)</span>{' '}
          instead would shift every output one step late.
        </p>
      </Card>
    </div>
  );
};
