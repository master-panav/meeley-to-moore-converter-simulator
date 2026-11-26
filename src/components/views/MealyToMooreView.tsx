/**
 * Mealy → Moore Conversion
 * Step-by-step state splitting with side-by-side diagrams. The converted diagram shows
 * construction progress: states created in the current step are amber, parts not yet
 * built are faded.
 */

import React, { useEffect, useMemo } from 'react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { MealyToMooreResult } from '../../core/types';
import { StepDebuggerBar, conversionProgress } from '../common/StepDebuggerBar';
import { Card, DiagramLegend, NotConvertible, PageHeader, tdClass, thClass } from '../common/ui';
import { AutomataGraphCanvas } from '../graph/AutomataGraphCanvas';

export const MealyToMooreView: React.FC = () => {
  const {
    activeMachine,
    conversionResult,
    mealyToMooreReachableOnly,
    setMealyToMooreReachableOnly,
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

  // This page only applies to Mealy machines; send Moore machines to the other direction.
  useEffect(() => {
    if (activeMachine.type !== 'MEALY') setView('moore-to-mealy');
  }, [activeMachine.type, setView]);

  const result = conversionResult as MealyToMooreResult | null;
  const valid = !!result && result.direction === 'MEALY_TO_MOORE';

  const progress = useMemo(
    () => (valid ? conversionProgress(result!.steps, currentStepIndex) : null),
    [valid, result, currentStepIndex]
  );

  if (activeMachine.type !== 'MEALY') return null;
  if (!valid || !progress) {
    return <NotConvertible onFix={() => setView('editor')} />;
  }

  const currentStep = result!.steps[currentStepIndex];
  // Only focus a single original state on steps that are about one state/transition.
  const focusesOneState =
    currentStep?.type === 'WIRE_TRANSITION' ||
    currentStep?.type === 'SPLIT_STATE_CREATED' ||
    currentStep?.type === 'CREATE_INITIAL_STATE';
  const activeOrigState = focusesOneState ? currentStep.highlightOriginalStates[0] : undefined;
  const activeOrigEdge = currentStep?.highlightOriginalEdges?.[0];
  const activeConvertedEdge = currentStep?.highlightConvertedEdges?.[0];
  const activeConvertedState =
    currentStep?.type === 'WIRE_TRANSITION' ? currentStep.highlightConvertedStates[0] : undefined;
  const r = result!;

  return (
    <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
      <PageHeader
        title="Convert Mealy → Moore"
        description={
          <>
            Every state <span className="font-mono">p</span> is split into one Moore state{' '}
            <span className="font-mono">(p, o)</span> per output <span className="font-mono">o</span> on its incoming
            transitions. A new start state <span className="font-mono text-amber-600">(q0, ⊥)</span> emits nothing before
            input is read.
          </>
        }
      >
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={mealyToMooreReachableOnly}
            onChange={(e) => setMealyToMooreReachableOnly(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Only build reachable states
        </label>
      </PageHeader>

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
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">Original Mealy machine</h2>
            <span className="text-[11px] text-slate-400 tabular-nums">{r.originalMachine.states.length} states</span>
          </div>
          <AutomataGraphCanvas
            machine={r.originalMachine}
            activeState={activeOrigState}
            activeEdge={activeOrigEdge}
            height="320px"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">Converted Moore machine</h2>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {progress.builtStates ? `${progress.builtStates.length} of ` : ''}
              {r.convertedMachine.states.length} states
            </span>
          </div>
          <AutomataGraphCanvas
            machine={r.convertedMachine}
            activeState={activeConvertedState}
            activeEdge={activeConvertedEdge}
            newStates={progress.newStates}
            builtStates={progress.builtStates}
            builtEdges={progress.builtEdges}
            height="420px"
          />
        </div>
      </div>
      <DiagramLegend showBuildState />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Outputs arriving at each Mealy state" meta="decides how each state is split">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className={thClass}>State p</th>
                <th className={thClass}>Incoming outputs</th>
                <th className={thClass}>Becomes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {r.originalMachine.states.map((p) => {
                const inOuts = r.incomingOutputsByState[p] || [];
                const isInitial = p === r.originalMachine.initialState;
                const isPruned = r.prunedUnreachableMealyStates.includes(p) && r.reachableOnly;
                const copies = r.stateCorrespondence.filter((s) => s.originalState === p).map((s) => s.mooreStateId);

                return (
                  <tr
                    key={p}
                    className={clsx(
                      'transition-colors',
                      activeOrigState === p && 'bg-indigo-50/70 dark:bg-indigo-950/40'
                    )}
                  >
                    <td className={clsx(tdClass, 'font-mono font-semibold text-slate-900 dark:text-white')}>
                      {p}
                      {isInitial && <span className="ml-1.5 font-sans text-[11px] font-normal text-slate-400">start</span>}
                    </td>
                    <td className={clsx(tdClass, 'font-mono text-indigo-600 dark:text-indigo-300')}>
                      {'{' + (inOuts.join(', ') || ' ') + '}'}
                    </td>
                    <td className={clsx(tdClass, 'font-mono text-xs text-slate-600 dark:text-slate-300')}>
                      {isPruned ? (
                        <span className="font-sans text-slate-400">removed (unreachable)</span>
                      ) : (
                        copies.join('  ') || <span className="font-sans text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        <Card title="Moore states and their outputs" meta={`${r.stateCorrespondence.length} states`}>
          <div className="max-h-[320px] overflow-y-auto">
            <table className="w-full text-[13px]">
              <thead className="sticky top-0 bg-white dark:bg-slate-900">
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className={thClass}>Moore state</th>
                  <th className={thClass}>From</th>
                  <th className={thClass}>Output λ'</th>
                  <th className={thClass}>Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {r.stateCorrespondence.map((s) => {
                  const built = !progress.builtStates || progress.builtStates.includes(s.mooreStateId);
                  const isNew = progress.newStates.includes(s.mooreStateId);
                  return (
                    <tr
                      key={s.mooreStateId}
                      className={clsx(
                        'transition-[background-color,opacity]',
                        isNew && 'bg-amber-50 dark:bg-amber-950/40',
                        !built && 'opacity-35'
                      )}
                    >
                      <td className={clsx(tdClass, 'font-mono font-semibold text-slate-900 dark:text-white')}>
                        {s.mooreStateId}
                      </td>
                      <td className={clsx(tdClass, 'font-mono text-slate-500')}>{s.originalState}</td>
                      <td
                        className={clsx(
                          tdClass,
                          'font-mono font-semibold',
                          s.outputSymbol === '⊥' ? 'text-amber-600' : 'text-indigo-600 dark:text-indigo-300'
                        )}
                      >
                        {s.outputSymbol}
                      </td>
                      <td className={clsx(tdClass, 'text-xs text-slate-500')}>
                        {s.isDedicatedInitial ? 'new start state, no output yet' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
