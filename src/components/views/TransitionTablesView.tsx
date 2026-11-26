/**
 * Transition Tables & Export Studio View
 * Displays formal 6-tuple specifications, side-by-side transition tables,
 * and academic copy/export controls (Markdown, LaTeX, JSON).
 */

import React, { useState } from 'react';
import {
  Table,
  Copy,
  Check,
  Download,
  FileCode,
  FileText,
} from 'lucide-react';
import { useMachineStore } from '../../store/useMachineStore';
import { MealyMachine, MooreMachine } from '../../core/types';
import {
  exportTransitionTableToMarkdown,
  exportTransitionTableToLatex,
  exportMachineToJson,
} from '../../core/serializer';

export const TransitionTablesView: React.FC = () => {
  const { activeMachine, conversionResult } = useMachineStore();
  const convertedMachine = conversionResult?.convertedMachine;

  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLatex, setCopiedLatex] = useState(false);

  const handleCopyMarkdown = () => {
    let md = exportTransitionTableToMarkdown(activeMachine);
    if (convertedMachine) {
      md += '\n\n' + exportTransitionTableToMarkdown(convertedMachine);
    }
    navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleCopyLatex = () => {
    let latex = exportTransitionTableToLatex(activeMachine);
    if (convertedMachine) {
      latex += '\n\n' + exportTransitionTableToLatex(convertedMachine);
    }
    navigator.clipboard.writeText(latex);
    setCopiedLatex(true);
    setTimeout(() => setCopiedLatex(false), 2000);
  };

  const handleDownloadJson = (machine: any, suffix: string) => {
    const jsonStr = exportMachineToJson(machine);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${machine.id || 'machine'}_${suffix}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-8 py-7 max-w-7xl mx-auto space-y-5">
      {/* Header & Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Transition tables</h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
            Both machines as formal tuples and transition tables. Copy them as Markdown or LaTeX for a report.
          </p>
        </div>

        {/* Copy/Export Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <FileText className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copiedMd ? 'Copied' : 'Copy as Markdown'}</span>
          </button>

          <button
            onClick={handleCopyLatex}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <FileCode className="w-3.5 h-3.5 text-indigo-500" />}
            <span>{copiedLatex ? 'Copied' : 'Copy as LaTeX'}</span>
          </button>
        </div>
      </div>

      {/* Formal 6-Tuple Mathematical Notations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Original Tuple */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Original machine  M = (Q, Σ, Γ, δ, λ, q0)
          </span>
          <div className="font-mono text-[13px] text-slate-800 dark:text-slate-200 space-y-1 pt-2">
            <p><strong>Q</strong> = {'{ ' + activeMachine.states.join(', ') + ' }'}</p>
            <p><strong>Σ</strong> = {'{ ' + activeMachine.inputAlphabet.join(', ') + ' }'}</p>
            <p><strong>Γ</strong> = {'{ ' + activeMachine.outputAlphabet.join(', ') + ' }'}</p>
            <p><strong>q0</strong> = {activeMachine.initialState}</p>
            <p className="text-[11px] text-slate-500 font-sans">
              Type: <strong>{activeMachine.type}</strong> ({activeMachine.type === 'MEALY' ? 'λ: Q × Σ → Γ' : 'λ: Q → Γ'})
            </p>
          </div>
          <button
            onClick={() => handleDownloadJson(activeMachine, 'original')}
            className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <Download className="w-3 h-3" /> Download JSON
          </button>
        </div>

        {/* Converted Tuple */}
        {convertedMachine && (
          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Converted machine  M' = (Q', Σ, Γ', δ', λ', q0')
            </span>
            <div className="font-mono text-[13px] text-slate-800 dark:text-slate-200 space-y-1 pt-2">
              <p><strong>Q'</strong> = {'{ ' + convertedMachine.states.join(', ') + ' }'}</p>
              <p><strong>Σ</strong> = {'{ ' + convertedMachine.inputAlphabet.join(', ') + ' }'}</p>
              <p><strong>Γ'</strong> = {'{ ' + convertedMachine.outputAlphabet.join(', ') + ' }'}</p>
              <p><strong>q0'</strong> = {convertedMachine.initialState}</p>
              <p className="text-[11px] text-slate-500 font-sans">
                Type: <strong>{convertedMachine.type}</strong> ({convertedMachine.type === 'MEALY' ? 'λ\': Q\' × Σ → Γ\'' : 'λ\': Q\' → Γ\' ∪ {⊥}'})
              </p>
            </div>
            <button
              onClick={() => handleDownloadJson(convertedMachine, 'converted')}
              className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> Download JSON
            </button>
          </div>
        )}
      </div>

      {/* Side-by-Side Transition Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Table 1: Original */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Original {activeMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <th className="p-2.5">State q</th>
                  {activeMachine.type === 'MOORE' && <th className="p-2.5">Output λ(q)</th>}
                  {activeMachine.inputAlphabet.map((a) => (
                    <th key={a} className="p-2.5">
                      on <span className="font-mono text-slate-800 dark:text-slate-200">{a}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {activeMachine.states.map((q) => {
                  const isInit = q === activeMachine.initialState;
                  return (
                    <tr key={q} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                        {isInit && <span className="font-sans text-slate-400 mr-1" title="start state">→</span>}
                        {q}
                      </td>
                      {activeMachine.type === 'MOORE' && (
                        <td className="p-2.5 text-indigo-600 dark:text-indigo-300 font-semibold">
                          {(activeMachine as MooreMachine).stateOutputs?.[q] ?? '—'}
                        </td>
                      )}
                      {activeMachine.inputAlphabet.map((a) => {
                        if (activeMachine.type === 'MEALY') {
                          const cell = (activeMachine as MealyMachine).transitions?.[q]?.[a];
                          return (
                            <td key={a} className="p-2.5">
                              {cell && cell.nextState ? (<>{cell.nextState} / <span className="text-indigo-600 dark:text-indigo-300 font-semibold">{cell.output}</span></>) : '—'}
                            </td>
                          );
                        } else {
                          const dest = (activeMachine as MooreMachine).transitions?.[q]?.[a];
                          return (
                            <td key={a} className="p-2.5">
                              {dest ?? '—'}
                            </td>
                          );
                        }
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Converted */}
        {convertedMachine && (
          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
              Converted {convertedMachine.type === 'MEALY' ? 'Mealy' : 'Moore'} machine
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <th className="p-2.5">State q'</th>
                    {convertedMachine.type === 'MOORE' && <th className="p-2.5">Output λ'(q')</th>}
                    {convertedMachine.inputAlphabet.map((a) => (
                      <th key={a} className="p-2.5">
                        on <span className="font-mono text-slate-800 dark:text-slate-200">{a}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {convertedMachine.states.map((q) => {
                    const isInit = q === convertedMachine.initialState;
                    return (
                      <tr key={q} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="p-2.5 font-bold text-slate-900 dark:text-white">
                          {isInit && <span className="font-sans text-slate-400 mr-1" title="start state">→</span>}
                          {q}
                        </td>
                        {convertedMachine.type === 'MOORE' && (
                          <td className="p-2.5 font-bold">
                            <span
                              className={
                                (convertedMachine as MooreMachine).stateOutputs?.[q] === '⊥'
                                  ? 'text-amber-600'
                                  : 'text-indigo-600 dark:text-indigo-400'
                              }
                            >
                              {(convertedMachine as MooreMachine).stateOutputs?.[q] ?? '—'}
                            </span>
                          </td>
                        )}
                        {convertedMachine.inputAlphabet.map((a) => {
                          if (convertedMachine.type === 'MEALY') {
                            const cell = (convertedMachine as MealyMachine).transitions?.[q]?.[a];
                            return (
                              <td key={a} className="p-2.5">
                                {cell && cell.nextState ? (<>{cell.nextState} / <span className="text-indigo-600 dark:text-indigo-300 font-semibold">{cell.output}</span></>) : '—'}
                              </td>
                            );
                          } else {
                            const dest = (convertedMachine as MooreMachine).transitions?.[q]?.[a];
                            return (
                              <td key={a} className="p-2.5">
                                {dest ?? '—'}
                              </td>
                            );
                          }
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
