/**
 * Verify
 * Checks output equivalence of the original and converted machines on every string up to
 * length L (bounded exhaustive test) and on a custom list of strings.
 *
 * Convention: the Moore machine's output at t = 0 (before any input) has no Mealy counterpart,
 * so it is shown but not compared; the remaining k outputs must match the Mealy outputs.
 */

import React, { useEffect, useMemo } from 'react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { SingleStringEquivalenceComparison } from '../../core/types';
import { Card, NotConvertible, PageHeader, tdClass, thClass } from '../common/ui';

const ROW_LIMIT = 60;

function seq(outputs: string[]) {
  return outputs.length === 0 ? 'ε' : outputs.join(' ');
}

const isInvalidInput = (r: SingleStringEquivalenceComparison) =>
  r.mealyStatus === 'INVALID_INPUT_SYMBOL' || r.mooreStatus === 'INVALID_INPUT_SYMBOL';

const ResultCell: React.FC<{ r: SingleStringEquivalenceComparison }> = ({ r }) =>
  isInvalidInput(r) ? (
    <span className="font-sans text-xs text-amber-700 dark:text-amber-400">symbol not in Σ</span>
  ) : r.isEquivalent ? (
    <span className="font-sans text-xs text-emerald-600">✓ same</span>
  ) : (
    <span className="font-sans text-xs font-semibold text-rose-600" title={r.explanation}>
      ✗ differs
    </span>
  );

const ComparisonTable: React.FC<{ rows: SingleStringEquivalenceComparison[] }> = ({ rows }) => (
  <table className="w-full text-[13px]">
    <thead className="sticky top-0 bg-white dark:bg-slate-900">
      <tr className="border-b border-slate-100 dark:border-slate-800">
        <th className={thClass}>Input w</th>
        <th className={clsx(thClass, 'text-right')}>|w|</th>
        <th className={thClass}>Mealy output</th>
        <th className={thClass}>Moore output (all)</th>
        <th className={thClass}>Moore output without t = 0</th>
        <th className={thClass}>Result</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
      {rows.map((r, idx) =>
        isInvalidInput(r) ? (
          <tr key={idx}>
            <td className={clsx(tdClass, 'font-semibold text-slate-900 dark:text-white')}>{r.inputDisplay}</td>
            <td className={clsx(tdClass, 'text-right text-slate-400')}>—</td>
            <td colSpan={3} className={clsx(tdClass, 'font-sans text-xs text-slate-400')}>
              not run: {r.explanation}
            </td>
            <td className={tdClass}>
              <ResultCell r={r} />
            </td>
          </tr>
        ) : (
        <tr key={idx} className={clsx(!r.isEquivalent && 'bg-rose-50/60 dark:bg-rose-950/20')}>
          <td className={clsx(tdClass, 'font-semibold text-slate-900 dark:text-white')}>{r.inputDisplay}</td>
          <td className={clsx(tdClass, 'text-right text-slate-400 tabular-nums')}>{r.inputTokens.length}</td>
          <td className={clsx(tdClass, 'text-indigo-600 dark:text-indigo-300')}>{seq(r.mealyOutputs)}</td>
          <td className={clsx(tdClass, 'text-slate-500')}>
            <span className="text-amber-600">{r.mooreRawOutputs[0]}</span>
            {r.mooreRawOutputs.length > 1 && <span> {r.mooreRawOutputs.slice(1).join(' ')}</span>}
          </td>
          <td className={clsx(tdClass, 'text-indigo-600 dark:text-indigo-300')}>{seq(r.moorePostInitialOutputs)}</td>
          <td className={tdClass}>
            <ResultCell r={r} />
          </td>
        </tr>
        )
      )}
    </tbody>
  </table>
);

export const EquivalenceTestingView: React.FC = () => {
  const {
    activeMachine,
    conversionResult,
    lengthBound,
    setLengthBound,
    exhaustiveReport,
    runExhaustiveCheck,
    batchStringsInput,
    setBatchStringsInput,
    batchResults,
    runBatchCheck,
    setView,
  } = useMachineStore();

  // Run the bounded check automatically the first time (and after the machine changes).
  useEffect(() => {
    if (conversionResult && !exhaustiveReport) runExhaustiveCheck();
  }, [conversionResult, exhaustiveReport, runExhaustiveCheck]);

  const sigmaSize = activeMachine.inputAlphabet.length;
  let projectedTotalStrings = 0;
  for (let i = 0; i <= lengthBound; i++) projectedTotalStrings += Math.pow(sigmaSize, i);

  // Show failures first so a problem is never hidden below the row limit.
  const orderedResults = useMemo(() => {
    if (!exhaustiveReport) return [];
    const fails = exhaustiveReport.results.filter((r) => !r.isEquivalent);
    const passes = exhaustiveReport.results.filter((r) => r.isEquivalent);
    return [...fails, ...passes];
  }, [exhaustiveReport]);

  if (!conversionResult) {
    return <NotConvertible onFix={() => setView('editor')} />;
  }

  const report = exhaustiveReport;
  const reportIsCurrent = report?.maxLengthBound === lengthBound;
  const originalIsMealy = activeMachine.type === 'MEALY';

  return (
    <div className="px-8 py-7 max-w-6xl mx-auto space-y-5">
      <PageHeader
        title="Verify output equivalence"
        description={
          <>
            Runs both machines on many inputs and compares their outputs. The Moore machine outputs one extra symbol at{' '}
            <span className="font-mono">t = 0</span>, before reading any input; it has no Mealy counterpart, so it is shown
            but not compared.
          </>
        }
      />

      {/* Convention, stated once and concretely */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-px rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 text-[13px]">
        <div className="bg-white dark:bg-slate-900 px-4 py-3">
          <div className="text-[11px] font-medium text-slate-400">Mealy, input of length k</div>
          <div className="mt-1 font-mono text-slate-800 dark:text-slate-200">o₁ o₂ … oₖ</div>
        </div>
        <div className="bg-white dark:bg-slate-900 px-4 py-3">
          <div className="text-[11px] font-medium text-slate-400">Moore, same input</div>
          <div className="mt-1 font-mono text-slate-800 dark:text-slate-200">
            <span className="text-amber-600">λ(q₀)</span> λ(q₁) … λ(qₖ)
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 px-4 py-3">
          <div className="text-[11px] font-medium text-slate-400">Equivalent when</div>
          <div className="mt-1 font-mono text-slate-800 dark:text-slate-200">λ(q₁) … λ(qₖ) = o₁ … oₖ</div>
        </div>
      </div>

      {/* Bounded exhaustive check */}
      <Card
        title={`All strings up to length L`}
        meta={
          projectedTotalStrings > 2048
            ? 'capped at 2048 strings'
            : `${projectedTotalStrings} strings including ε`
        }
      >
        <div className="px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            Max length L
            <input
              type="number"
              min={1}
              max={8}
              value={lengthBound}
              onChange={(e) => setLengthBound(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
              className="w-14 h-8 px-2 font-mono text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-center"
            />
          </label>
          <button
            onClick={runExhaustiveCheck}
            className="h-8 px-3 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
          >
            {reportIsCurrent ? 'Run again' : `Run for L = ${lengthBound}`}
          </button>

          {report && (
            <div
              className={clsx(
                'ml-auto text-[13px]',
                report.allEquivalent ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
              )}
              role="status"
            >
              {report.allEquivalent ? (
                <>
                  <span className="font-semibold">Equivalent</span> on all {report.totalStringsTested} strings of
                  length ≤ {report.maxLengthBound}
                </>
              ) : (
                <>
                  <span className="font-semibold">Not equivalent:</span> {report.failedCount} of{' '}
                  {report.totalStringsTested} strings differ (first: “{report.firstFailure?.inputDisplay}”)
                </>
              )}
              {report.cappedBySafetyLimit && <span className="text-slate-400"> · capped</span>}
              {!reportIsCurrent && <span className="text-slate-400"> · result is for L = {report.maxLengthBound}</span>}
            </div>
          )}
        </div>

        {report && (
          <>
            <div className="max-h-[340px] overflow-y-auto">
              <ComparisonTable rows={orderedResults.slice(0, ROW_LIMIT)} />
            </div>
            {orderedResults.length > ROW_LIMIT && (
              <p className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
                Showing {ROW_LIMIT} of {orderedResults.length} strings
                {report.failedCount > 0 ? ' (differences first)' : ''}.
              </p>
            )}
          </>
        )}

        <p className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Passing this test is evidence, not proof. Equivalence for <em>every</em> string follows from the construction:
          after reading the same input, the {originalIsMealy ? 'Moore' : 'Mealy'} machine is in a state that corresponds
          to the {originalIsMealy ? 'Mealy' : 'Moore'} machine’s state, and the output for each step is the same.
        </p>
      </Card>

      {/* Custom strings */}
      <Card title="Your own test strings" meta="one per line · ε for the empty string">
        <div className="p-4 space-y-3">
          <textarea
            rows={4}
            value={batchStringsInput}
            onChange={(e) => setBatchStringsInput(e.target.value)}
            spellCheck={false}
            aria-label="Test strings, one per line"
            className="w-full p-3 font-mono text-[13px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
          />
          <button
            onClick={runBatchCheck}
            className="h-8 px-3 rounded-md border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
          >
            Compare these strings
          </button>
        </div>
        {batchResults.length > 0 && (
          <div className="border-t border-slate-100 dark:border-slate-800">
            <ComparisonTable rows={batchResults} />
          </div>
        )}
      </Card>
    </div>
  );
};
