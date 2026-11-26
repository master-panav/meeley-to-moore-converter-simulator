/**
 * Simulate
 * Runs one input string on the original and converted machines in lockstep.
 * Shows the outputs aligned by time step (Moore's extra output at t = 0 included),
 * the current state on both diagrams, and a detailed per-step trace.
 */

import React, { useEffect, useMemo } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { tokenizeInputString } from '../../core/tokenizer';
import { AutomataGraphCanvas } from '../graph/AutomataGraphCanvas';
import { Card, NotConvertible, PageHeader, tdClass, thClass } from '../common/ui';

const iconButton =
  'h-8 w-8 grid place-items-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:hover:bg-transparent transition-colors';

export const StringSimulatorView: React.FC = () => {
  const {
    activeMachine,
    conversionResult,
    simInputString,
    setSimInputString,
    simTokens,
    simTrace,
    simConvertedTrace,
    simCurrentStep,
    isSimPlaying,
    simSpeedMs,
    runSimulation,
    stepSimForward,
    stepSimBack,
    resetSimulationStep,
    toggleSimPlay,
    setSimSpeed,
    setView,
  } = useMachineStore();

  const convertedMachine = conversionResult?.convertedMachine;

  // Re-tokenize against the *current* alphabet and re-run whenever the input or machine changes.
  // (Previously tokens were only refreshed while typing, so switching machines reused stale tokens.)
  useEffect(() => {
    setSimInputString(simInputString);
    runSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMachine, conversionResult, simInputString]);

  // Autoplay
  useEffect(() => {
    if (!isSimPlaying) return;
    const timer = setInterval(stepSimForward, simSpeedMs);
    return () => clearInterval(timer);
  }, [isSimPlaying, simSpeedMs, stepSimForward]);

  // ← / → stepping when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') stepSimForward();
      if (e.key === 'ArrowLeft') stepSimBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepSimForward, stepSimBack]);

  const tokenInfo = useMemo(
    () => tokenizeInputString(simInputString, activeMachine.inputAlphabet),
    [simInputString, activeMachine.inputAlphabet]
  );

  if (!convertedMachine) {
    return <NotConvertible onFix={() => setView('editor')} />;
  }

  // The tokenizer drops unknown symbols; never simulate a silently shortened string.
  const inputOk = tokenInfo.valid;
  const totalSteps = inputOk ? simTrace?.steps.length ?? 0 : 0;
  const shownStep = inputOk ? simCurrentStep : 0;
  const origStep = simTrace?.steps?.[shownStep - 1];
  const convStep = simConvertedTrace?.steps?.[shownStep - 1];

  const activeOrigState =
    shownStep === 0 ? activeMachine.initialState : origStep?.toState ?? simTrace?.finalState;
  const activeConvertedState =
    shownStep === 0 ? convertedMachine.initialState : convStep?.toState ?? simConvertedTrace?.finalState;
  const activeOrigEdge =
    origStep && origStep.toState ? { from: origStep.fromState, input: origStep.inputSymbol, to: origStep.toState } : null;
  const activeConvertedEdge =
    convStep && convStep.toState ? { from: convStep.fromState, input: convStep.inputSymbol, to: convStep.toState } : null;

  const originalIsMealy = activeMachine.type === 'MEALY';
  const travelMs = Math.round(Math.min(simSpeedMs * 0.75, 650));
  const mealyTrace = originalIsMealy ? simTrace : simConvertedTrace;
  const mooreTrace = originalIsMealy ? simConvertedTrace : simTrace;
  const mealyLabel = `Mealy${originalIsMealy ? '' : ' (converted)'}`;
  const mooreLabel = `Moore${originalIsMealy ? ' (converted)' : ''}`;

  const k = simTokens.length;
  const columns = Array.from({ length: k + 1 }, (_, t) => t); // t = 0..k
  const mealyOut = (t: number) => (t === 0 ? undefined : mealyTrace?.steps[t - 1]?.emittedOutput ?? null);
  const mooreOut = (t: number) =>
    t === 0 ? mooreTrace?.preInputInitialOutput ?? null : mooreTrace?.steps[t - 1]?.emittedOutput ?? null;
  const matchAt = (t: number) => t > 0 && mealyOut(t) !== null && mealyOut(t) === mooreOut(t);

  const finished = simCurrentStep >= totalSteps;
  const allMatch = columns.slice(1).every((t) => matchAt(t));
  const halted = simTrace?.status !== 'COMPLETE' ? simTrace?.haltReason : undefined;

  // One sentence describing what happened at the current time step.
  const narrate = (): React.ReactNode => {
    if (simCurrentStep === 0) {
      return (
        <>
          Nothing read yet. Mealy is in <M>{mealyTrace?.initialState}</M>; Moore is in{' '}
          <M>{mooreTrace?.initialState}</M> and already outputs <M amber>{mooreOut(0)}</M>.
        </>
      );
    }
    const ms = mealyTrace?.steps[simCurrentStep - 1];
    const mo = mooreTrace?.steps[simCurrentStep - 1];
    if (!ms || !mo) return null;
    return (
      <>
        Read <M>{ms.inputSymbol}</M>: Mealy moves <M>{ms.fromState}</M> → <M>{ms.toState ?? 'halt'}</M> and outputs{' '}
        <M accent>{ms.emittedOutput ?? '—'}</M>; Moore enters <M>{mo.toState ?? 'halt'}</M> and outputs{' '}
        <M accent>{mo.emittedOutput ?? '—'}</M>.
      </>
    );
  };

  return (
    <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
      <PageHeader
        title="Simulate an input string"
        description="Both machines read the same input one symbol at a time. Compare what each one outputs at every step."
      />

      {/* Input + controls */}
      <section className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3.5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[300px]">
            <label htmlFor="sim-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Input string
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="sim-input"
                type="text"
                value={simInputString}
                onChange={(e) => setSimInputString(e.target.value)}
                placeholder="e.g. 0 1 1 0"
                spellCheck={false}
                aria-invalid={!tokenInfo.valid}
                aria-describedby="sim-input-hint"
                className={clsx(
                  'flex-1 h-9 px-3 font-mono text-sm rounded-md border bg-white dark:bg-slate-950 text-slate-900 dark:text-white',
                  tokenInfo.valid ? 'border-slate-300 dark:border-slate-700' : 'border-rose-400 dark:border-rose-500'
                )}
              />
              <button
                onClick={() => setSimInputString('ε')}
                title="Use the empty string ε"
                className="h-9 px-3 rounded-md border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                ε
              </button>
            </div>
            <p id="sim-input-hint" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {tokenInfo.valid ? (
                <>
                  Symbols from Σ = {'{'}
                  <span className="font-mono">{activeMachine.inputAlphabet.join(', ')}</span>
                  {'}'}, separated by spaces or written together. Leave empty or type ε for the empty string.
                </>
              ) : (
                <span className="text-rose-600 dark:text-rose-400">
                  {tokenInfo.unknownTokens.map((t) => `“${t}”`).join(', ')}{' '}
                  {tokenInfo.unknownTokens.length > 1 ? 'are' : 'is'} not in Σ = {'{'}
                  <span className="font-mono">{activeMachine.inputAlphabet.join(', ')}</span>
                  {'}'}. Fix the input to run the simulation.
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-0.5 pb-6">
            <button onClick={resetSimulationStep} title="Back to the start (t = 0)" aria-label="Back to the start" className={iconButton}>
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={stepSimBack}
              disabled={simCurrentStep === 0}
              title="Previous step (←)"
              aria-label="Previous step"
              className={iconButton}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (!isSimPlaying && finished) resetSimulationStep();
                toggleSimPlay();
              }}
              disabled={totalSteps === 0}
              className="h-8 px-3 mx-0.5 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {isSimPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              {isSimPlaying ? 'Pause' : finished && totalSteps > 0 ? 'Replay' : 'Play'}
            </button>
            <button
              onClick={stepSimForward}
              disabled={finished}
              title="Next step (→)"
              aria-label="Next step"
              className={iconButton}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <select
              value={simSpeedMs}
              onChange={(e) => setSimSpeed(Number(e.target.value))}
              aria-label="Playback speed"
              className="ml-1 h-8 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 px-1.5 cursor-pointer"
            >
              <option value={1200}>Slow</option>
              <option value={700}>Normal</option>
              <option value={350}>Fast</option>
            </select>
          </div>
        </div>

        {/* Input tape with sliding read head */}
        {inputOk && k > 0 && (
          <InputTape tokens={simTokens} current={simCurrentStep} narration={narrate()} />
        )}

        {/* Output alignment strip */}
        {inputOk && (
        <div className="mt-2 overflow-x-auto">
          <table className="border-separate border-spacing-x-1 border-spacing-y-0.5 font-mono text-[13px]">
            <tbody>
              <tr>
                <th className="pr-3 text-left font-sans text-[11px] font-medium text-slate-400 whitespace-nowrap">time t</th>
                {columns.map((t) => (
                  <td
                    key={t}
                    className={clsx(
                      'w-9 text-center text-[11px] tabular-nums',
                      t === simCurrentStep ? 'text-indigo-600 font-semibold' : 'text-slate-400'
                    )}
                  >
                    {t}
                  </td>
                ))}
              </tr>
              <StripRow label="input" columns={columns} current={simCurrentStep} render={(t) => (t === 0 ? '' : simTokens[t - 1])} />
              <StripRow
                label={mealyLabel}
                columns={columns}
                current={simCurrentStep}
                render={(t) => (t === 0 ? '' : mealyOut(t) ?? '·')}
                accent
              />
              <StripRow
                label={mooreLabel}
                columns={columns}
                current={simCurrentStep}
                render={(t) => mooreOut(t) ?? '·'}
                accent
                highlightFirst
              />
              <tr>
                <th className="pr-3 text-left font-sans text-[11px] font-medium text-slate-400">same?</th>
                {columns.map((t) => (
                  <td
                    key={t}
                    className={clsx(
                      'text-center text-xs transition-opacity',
                      t > simCurrentStep && 'opacity-20',
                      t === 0 ? 'text-slate-400' : matchAt(t) ? 'text-emerald-600' : 'text-rose-600 font-semibold'
                    )}
                    title={t === 0 ? 'Not compared: only the Moore machine outputs before reading input' : undefined}
                  >
                    {t === 0 ? '–' : matchAt(t) ? '✓' : '✗'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        )}

        {inputOk && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {halted ? (
            <span className="text-rose-600 dark:text-rose-400">{halted}</span>
          ) : k === 0 ? (
            <>
              Empty input: the Mealy machine outputs nothing; the Moore machine outputs only{' '}
              <span className="font-mono text-amber-600">{mooreOut(0)}</span> at t = 0, which is not compared. The
              machines agree.
            </>
          ) : finished ? (
            allMatch ? (
              <>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">Outputs agree at every step.</span>{' '}
                The Moore output at t = 0 (<span className="font-mono text-amber-600">{mooreOut(0)}</span>) is produced
                before any input is read and is not compared.
              </>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-medium">The outputs differ — see the ✗ columns.</span>
            )
          ) : (
            <>
              Step {simCurrentStep} of {totalSteps}. The Moore output at t = 0 is produced before reading input and is
              not compared.
            </>
          )}
        </p>
        )}
      </section>

      {/* Diagrams */}
      <div className="grid grid-cols-1 gap-5">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Original {originalIsMealy ? 'Mealy' : 'Moore'} machine
            </h2>
            <span className="text-[11px] text-slate-400">
              in state <span className="font-mono text-slate-700 dark:text-slate-200">{activeOrigState}</span>
            </span>
          </div>
          <AutomataGraphCanvas
            machine={activeMachine}
            activeState={activeOrigState}
            activeEdge={activeOrigEdge}
            animateStep={simCurrentStep}
            animateMs={travelMs}
            height="320px"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Converted {originalIsMealy ? 'Moore' : 'Mealy'} machine
            </h2>
            <span className="text-[11px] text-slate-400">
              in state <span className="font-mono text-slate-700 dark:text-slate-200">{activeConvertedState}</span>
            </span>
          </div>
          <AutomataGraphCanvas
            machine={convertedMachine}
            activeState={activeConvertedState}
            activeEdge={activeConvertedEdge}
            animateStep={simCurrentStep}
            animateMs={travelMs}
            height="400px"
          />
        </div>
      </div>

      {/* Detailed trace */}
      {inputOk && (
      <Card title="Step-by-step trace" meta={`step ${simCurrentStep} of ${totalSteps}`}>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className={thClass}>t</th>
              <th className={thClass}>Input</th>
              <th className={thClass}>Mealy move</th>
              <th className={thClass}>Mealy output</th>
              <th className={thClass}>Moore state entered</th>
              <th className={thClass}>Moore output</th>
              <th className={thClass}>Same?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
            <tr className={clsx('text-slate-500', simCurrentStep === 0 && 'bg-indigo-50/70 dark:bg-indigo-950/40')}>
              <td className={tdClass}>0</td>
              <td className={tdClass}>—</td>
              <td className={tdClass}>start in {mealyTrace?.initialState}</td>
              <td className={clsx(tdClass, 'font-sans text-xs')}>none</td>
              <td className={tdClass}>start in {mooreTrace?.initialState}</td>
              <td className={clsx(tdClass, 'text-amber-600 font-semibold')}>{mooreTrace?.preInputInitialOutput ?? '⊥'}</td>
              <td className={clsx(tdClass, 'font-sans text-xs')}>not compared</td>
            </tr>
            {(mealyTrace?.steps || []).map((mStep, idx) => {
              const mooreStep = mooreTrace?.steps?.[idx];
              const isMatch = mStep.emittedOutput !== null && mStep.emittedOutput === mooreStep?.emittedOutput;
              const t = idx + 1;
              return (
                <tr
                  key={idx}
                  className={clsx(
                    'transition-[background-color,opacity]',
                    t === simCurrentStep && 'bg-indigo-50/70 dark:bg-indigo-950/40',
                    t > simCurrentStep && 'opacity-35'
                  )}
                >
                  <td className={clsx(tdClass, 'text-slate-500')}>{t}</td>
                  <td className={clsx(tdClass, 'text-slate-900 dark:text-white')}>{mStep.inputSymbol}</td>
                  <td className={clsx(tdClass, 'text-slate-700 dark:text-slate-300')}>
                    {mStep.fromState} → {mStep.toState ?? 'halt'}
                  </td>
                  <td className={clsx(tdClass, 'text-indigo-600 dark:text-indigo-300 font-semibold')}>
                    {mStep.emittedOutput ?? '—'}
                  </td>
                  <td className={clsx(tdClass, 'text-slate-700 dark:text-slate-300')}>{mooreStep?.toState ?? 'halt'}</td>
                  <td className={clsx(tdClass, 'text-indigo-600 dark:text-indigo-300 font-semibold')}>
                    {mooreStep?.emittedOutput ?? '—'}
                  </td>
                  <td className={clsx(tdClass, 'font-sans text-xs', isMatch ? 'text-emerald-600' : 'text-rose-600 font-semibold')}>
                    {isMatch ? '✓ same' : '✗ differs'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      )}
    </div>
  );
};

const StripRow: React.FC<{
  label: string;
  columns: number[];
  current: number;
  render: (t: number) => React.ReactNode;
  accent?: boolean;
  highlightFirst?: boolean;
}> = ({ label, columns, current, render, accent, highlightFirst }) => (
  <tr>
    <th className="pr-3 text-left font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
      {label}
    </th>
    {columns.map((t) => {
      const value = render(t);
      const empty = value === '' || value === undefined;
      return (
        <td
          key={t === current ? `${t}-now` : t}
          className={clsx(
            'h-8 min-w-[2.25rem] px-1.5 text-center rounded transition-[background-color,opacity] duration-200',
            t === current && !empty && 'motion-safe:animate-pop',
            t > current && 'opacity-25',
            empty
              ? ''
              : t === current
              ? 'bg-indigo-600 text-white font-semibold'
              : highlightFirst && t === 0
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 font-semibold'
              : accent
              ? 'bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-semibold'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
          )}
        >
          {value}
        </td>
      );
    })}
  </tr>
);

/** Inline monospace symbol used in the narration line. */
const M: React.FC<{ children: React.ReactNode; accent?: boolean; amber?: boolean }> = ({ children, accent, amber }) => (
  <span
    className={clsx(
      'font-mono',
      accent ? 'text-indigo-600 dark:text-indigo-300 font-semibold' : amber ? 'text-amber-600 font-semibold' : 'text-slate-800 dark:text-slate-100'
    )}
  >
    {children}
  </span>
);

const CELL = 40; // px per tape cell, including the gap

/**
 * Input tape: a left-end marker ⊢ followed by the input symbols. The read head (▼) slides to the
 * symbol read at the current step; symbols already read are dimmed.
 */
const InputTape: React.FC<{ tokens: string[]; current: number; narration: React.ReactNode }> = ({
  tokens,
  current,
  narration,
}) => (
  <div className="mt-3 flex items-end gap-5">
    <div className="relative shrink-0 overflow-x-auto pb-1" aria-label={`Input tape, ${current} of ${tokens.length} symbols read`}>
      <div className="relative h-4" style={{ width: (tokens.length + 1) * CELL }}>
        <span
          className="absolute top-0 text-indigo-600 text-xs leading-none motion-safe:transition-transform motion-safe:duration-300 ease-out"
          style={{ transform: `translateX(${current * CELL + CELL / 2 - 5}px)` }}
          aria-hidden="true"
        >
          ▼
        </span>
      </div>
      <div className="flex" style={{ gap: 4 }}>
        {[null, ...tokens].map((tok, i) => (
          <div
            key={i}
            style={{ width: CELL - 4 }}
            className={clsx(
              'h-9 grid place-items-center rounded-md border font-mono text-sm transition-colors duration-200',
              i === 0
                ? 'border-transparent text-slate-400'
                : i === current
                ? 'border-indigo-600 bg-indigo-600 text-white font-semibold'
                : i < current
                ? 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-400'
                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            )}
          >
            {i === 0 ? '⊢' : tok}
          </div>
        ))}
      </div>
    </div>
    <p className="pb-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 min-w-0" aria-live="polite">
      {narration}
    </p>
  </div>
);
