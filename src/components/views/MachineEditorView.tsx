/**
 * Machine Editor View
 * Dynamic user-defined machine builder supporting multi-character tokens,
 * interactive transition matrix, and real-time validation diagnostics.
 */

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useMachineStore } from '../../store/useMachineStore';
import { MealyMachine, MooreMachine, AutomatonMachine } from '../../core/types';

export const MachineEditorView: React.FC = () => {
  const {
    activeMachine,
    updateMachine,
    validationReport,
    runConversion,
    setView,
  } = useMachineStore();

  const [newStateInput, setNewStateInput] = useState('');
  const [newSigmaInput, setNewSigmaInput] = useState('');
  const [newGammaInput, setNewGammaInput] = useState('');

  const isMealy = activeMachine.type === 'MEALY';

  // Toggle Machine Type
  const handleTypeChange = (newType: 'MEALY' | 'MOORE') => {
    if (newType === activeMachine.type) return;

    if (newType === 'MEALY') {
      const newMealy: MealyMachine = {
        schemaVersion: '1.0.0',
        id: `custom-mealy-${Date.now()}`,
        name: 'Custom Mealy Machine',
        type: 'MEALY',
        states: [...activeMachine.states],
        inputAlphabet: [...activeMachine.inputAlphabet],
        outputAlphabet: activeMachine.outputAlphabet.filter((o) => o !== '⊥'),
        initialState: activeMachine.initialState,
        allowPartial: activeMachine.allowPartial,
        transitions: {},
      };
      // Keep the existing destinations; use the destination's Moore output as the transition output.
      const prevMoore = activeMachine as MooreMachine;
      for (const q of newMealy.states) {
        newMealy.transitions[q] = {};
        for (const a of newMealy.inputAlphabet) {
          const dest = prevMoore.transitions?.[q]?.[a] ?? newMealy.states[0] ?? null;
          const destOut = dest ? prevMoore.stateOutputs?.[dest] : undefined;
          newMealy.transitions[q][a] = {
            nextState: dest,
            output: destOut && newMealy.outputAlphabet.includes(destOut) ? destOut : newMealy.outputAlphabet[0] || null,
          };
        }
      }
      updateMachine(() => newMealy);
    } else {
      const newMoore: MooreMachine = {
        schemaVersion: '1.0.0',
        id: `custom-moore-${Date.now()}`,
        name: 'Custom Moore Machine',
        type: 'MOORE',
        states: [...activeMachine.states],
        inputAlphabet: [...activeMachine.inputAlphabet],
        outputAlphabet: [...activeMachine.outputAlphabet],
        initialState: activeMachine.initialState,
        allowPartial: activeMachine.allowPartial,
        stateOutputs: {},
        transitions: {},
      };
      // Keep the existing destinations; each state starts with the first output symbol.
      const prevMealy = activeMachine as MealyMachine;
      for (const q of newMoore.states) {
        newMoore.stateOutputs[q] = newMoore.outputAlphabet[0] || '';
        newMoore.transitions[q] = {};
        for (const a of newMoore.inputAlphabet) {
          newMoore.transitions[q][a] = prevMealy.transitions?.[q]?.[a]?.nextState ?? newMoore.states[0] ?? null;
        }
      }
      updateMachine(() => newMoore);
    }
  };

  // Add state
  const handleAddState = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newStateInput.trim();
    if (!token || activeMachine.states.includes(token)) return;

    updateMachine((prev) => {
      const nextStates = [...prev.states, token];
      const nextInitial = prev.initialState ? prev.initialState : token;

      if (prev.type === 'MEALY') {
        const mealy = { ...(prev as MealyMachine) };
        const transitions = { ...mealy.transitions };
        transitions[token] = {};
        for (const a of mealy.inputAlphabet) {
          transitions[token][a] = { nextState: null, output: null };
        }
        return {
          ...mealy,
          states: nextStates,
          initialState: nextInitial,
          transitions,
        };
      } else {
        const moore = { ...(prev as MooreMachine) };
        const stateOutputs = { ...moore.stateOutputs, [token]: moore.outputAlphabet[0] || '' };
        const transitions = { ...moore.transitions };
        transitions[token] = {};
        for (const a of moore.inputAlphabet) {
          transitions[token][a] = null;
        }
        return {
          ...moore,
          states: nextStates,
          initialState: nextInitial,
          stateOutputs,
          transitions,
        };
      }
    });

    setNewStateInput('');
  };

  // Remove state
  const handleRemoveState = (stateToRemove: string) => {
    updateMachine((prev) => {
      const nextStates = prev.states.filter((s) => s !== stateToRemove);
      const nextInitial = prev.initialState === stateToRemove ? nextStates[0] || '' : prev.initialState;

      if (prev.type === 'MEALY') {
        const mealy = prev as MealyMachine;
        const transitions: Record<string, any> = {};
        for (const q of nextStates) {
          transitions[q] = {};
          for (const a of mealy.inputAlphabet) {
            const cell = mealy.transitions?.[q]?.[a];
            transitions[q][a] = cell?.nextState === stateToRemove ? { nextState: null, output: null } : cell;
          }
        }
        return { ...mealy, states: nextStates, initialState: nextInitial, transitions };
      } else {
        const moore = prev as MooreMachine;
        const stateOutputs = { ...moore.stateOutputs };
        delete stateOutputs[stateToRemove];
        const transitions: Record<string, any> = {};
        for (const q of nextStates) {
          transitions[q] = {};
          for (const a of moore.inputAlphabet) {
            const dest = moore.transitions?.[q]?.[a];
            transitions[q][a] = dest === stateToRemove ? null : dest;
          }
        }
        return { ...moore, states: nextStates, initialState: nextInitial, stateOutputs, transitions };
      }
    });
  };

  // Add Sigma symbol
  const handleAddSigma = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newSigmaInput.trim();
    if (!token || activeMachine.inputAlphabet.includes(token)) return;

    updateMachine((prev) => {
      const nextSigma = [...prev.inputAlphabet, token];
      if (prev.type === 'MEALY') {
        const mealy = prev as MealyMachine;
        const transitions = { ...mealy.transitions };
        for (const q of mealy.states) {
          transitions[q] = { ...(transitions[q] || {}), [token]: { nextState: null, output: null } };
        }
        return { ...mealy, inputAlphabet: nextSigma, transitions };
      } else {
        const moore = prev as MooreMachine;
        const transitions = { ...moore.transitions };
        for (const q of moore.states) {
          transitions[q] = { ...(transitions[q] || {}), [token]: null };
        }
        return { ...moore, inputAlphabet: nextSigma, transitions };
      }
    });
    setNewSigmaInput('');
  };

  // Remove Sigma symbol
  const handleRemoveSigma = (sym: string) => {
    updateMachine((prev) => {
      const nextSigma = prev.inputAlphabet.filter((s) => s !== sym);
      if (prev.type === 'MEALY') {
        const mealy = prev as MealyMachine;
        const transitions = { ...mealy.transitions };
        for (const q of mealy.states) {
          const row = { ...transitions[q] };
          delete row[sym];
          transitions[q] = row;
        }
        return { ...mealy, inputAlphabet: nextSigma, transitions };
      } else {
        const moore = prev as MooreMachine;
        const transitions = { ...moore.transitions };
        for (const q of moore.states) {
          const row = { ...transitions[q] };
          delete row[sym];
          transitions[q] = row;
        }
        return { ...moore, inputAlphabet: nextSigma, transitions };
      }
    });
  };

  // Add Gamma symbol
  const handleAddGamma = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newGammaInput.trim();
    if (!token || activeMachine.outputAlphabet.includes(token)) return;

    updateMachine((prev) => ({
      ...prev,
      outputAlphabet: [...prev.outputAlphabet, token],
    }));
    setNewGammaInput('');
  };

  // Remove Gamma symbol
  const handleRemoveGamma = (sym: string) => {
    updateMachine((prev) => ({
      ...prev,
      outputAlphabet: prev.outputAlphabet.filter((g) => g !== sym),
    }));
  };

  // Update transition cell
  const handleTransitionCellChange = (
    q: string,
    a: string,
    field: 'nextState' | 'output',
    value: string
  ) => {
    const nextVal = value === '' ? null : value;
    updateMachine((prev) => {
      if (prev.type === 'MEALY') {
        const mealy = prev as MealyMachine;
        const row = { ...(mealy.transitions[q] || {}) };
        const cell = { ...(row[a] || { nextState: null, output: null }) };
        cell[field] = nextVal;
        row[a] = cell;
        return {
          ...mealy,
          transitions: {
            ...mealy.transitions,
            [q]: row,
          },
        };
      } else {
        const moore = prev as MooreMachine;
        const row = { ...(moore.transitions[q] || {}) };
        row[a] = nextVal;
        return {
          ...moore,
          transitions: {
            ...moore.transitions,
            [q]: row,
          },
        };
      }
    });
  };

  // Update Moore state output
  const handleMooreStateOutputChange = (q: string, outputVal: string) => {
    updateMachine((prev) => {
      const moore = prev as MooreMachine;
      return {
        ...moore,
        stateOutputs: {
          ...moore.stateOutputs,
          [q]: outputVal,
        },
      };
    });
  };

  // Map validation errors to the cells they refer to, so problems are shown where they are.
  const cellErrors = new Map<string, string>();
  const stateErrors = new Map<string, string>();
  for (const err of validationReport.errors) {
    if (err.stateId && err.inputSymbol) cellErrors.set(`${err.stateId}|${err.inputSymbol}`, err.message);
    else if (err.stateId) stateErrors.set(err.stateId, err.message);
  }
  const errorRing = 'border-rose-400 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40';
  const fieldBase =
    'h-8 px-2 rounded-md border bg-white dark:bg-slate-950 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/40';

  return (
    <div className="px-8 py-7 max-w-6xl mx-auto space-y-5">
      {/* View Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Machine</h1>
          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
            Define the machine to convert. It is checked as you edit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div role="radiogroup" aria-label="Machine type" className="flex p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800">
            {(['MEALY', 'MOORE'] as const).map((t) => (
              <button
                key={t}
                role="radio"
                aria-checked={activeMachine.type === t}
                onClick={() => handleTypeChange(t)}
                title={t === 'MEALY' ? 'Outputs on transitions' : 'Outputs on states'}
                className={`px-3 py-1.5 rounded text-xs transition-colors ${
                  activeMachine.type === t
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t === 'MEALY' ? 'Mealy · output on transitions' : 'Moore · output in states'}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              runConversion();
              setView(isMealy ? 'mealy-to-moore' : 'moore-to-mealy');
            }}
            disabled={!validationReport.isValid}
            title={validationReport.isValid ? undefined : 'Fix the problems below first'}
            className="h-8 px-3 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            Convert to {isMealy ? 'Moore' : 'Mealy'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Machine Metadata & Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 md:col-span-2 space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Machine Name</label>
            <input
              type="text"
              value={activeMachine.name}
              onChange={(e) => updateMachine((prev) => ({ ...prev, name: e.target.value }))}
              className="mt-1 w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Description</label>
            <input
              type="text"
              value={activeMachine.description || ''}
              onChange={(e) => updateMachine((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="e.g. Sequence detector or modulo counter..."
              className="mt-1 w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Completeness Mode</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Complete transducers require transitions for all (q, a) pairs. Partial mode allows undefined halts.
            </p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer mt-3">
            <input
              type="checkbox"
              checked={activeMachine.allowPartial || false}
              onChange={(e) => updateMachine((prev) => ({ ...prev, allowPartial: e.target.checked }))}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Allow Partial Deterministic Machine
            </span>
          </label>
        </div>
      </div>

      {/* 6-Tuple Definition Panels (Q, Sigma, Gamma, q0) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* States Q Panel */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
              States Q ({activeMachine.states.length})
            </span>
            <span className="text-[11px] text-slate-400">select ● to mark the start state</span>
          </div>

          <div className="flex flex-wrap gap-1.5 min-h-[50px] p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            {activeMachine.states.map((q) => (
              <span
                key={q}
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-mono font-semibold border ${
                  q === activeMachine.initialState
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                    : 'bg-white text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="initialStateRadio"
                  checked={q === activeMachine.initialState}
                  onChange={() => updateMachine((prev) => ({ ...prev, initialState: q }))}
                  title="Mark as Initial State"
                  className="w-3 h-3 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span>{q}</span>
                <button
                  onClick={() => handleRemoveState(q)}
                  title="Remove State"
                  className="text-slate-400 hover:text-rose-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddState} className="flex gap-1.5">
            <input
              type="text"
              value={newStateInput}
              onChange={(e) => setNewStateInput(e.target.value)}
              placeholder="e.g. q3 or IDLE"
              className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>

        {/* Input Alphabet Sigma Panel */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            Input Alphabet Σ ({activeMachine.inputAlphabet.length})
          </span>

          <div className="flex flex-wrap gap-1.5 min-h-[50px] p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            {activeMachine.inputAlphabet.map((sym) => (
              <span
                key={sym}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono font-bold bg-white text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
              >
                <span>{sym}</span>
                <button
                  onClick={() => handleRemoveSigma(sym)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddSigma} className="flex gap-1.5">
            <input
              type="text"
              value={newSigmaInput}
              onChange={(e) => setNewSigmaInput(e.target.value)}
              placeholder="e.g. 0 or req"
              className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>

        {/* Output Alphabet Gamma Panel */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            Output Alphabet Γ ({activeMachine.outputAlphabet.length})
          </span>

          <div className="flex flex-wrap gap-1.5 min-h-[50px] p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            {activeMachine.outputAlphabet.map((sym) => (
              <span
                key={sym}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono font-bold bg-white text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
              >
                <span>{sym}</span>
                <button
                  onClick={() => handleRemoveGamma(sym)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddGamma} className="flex gap-1.5">
            <input
              type="text"
              value={newGammaInput}
              onChange={(e) => setNewGammaInput(e.target.value)}
              placeholder="e.g. 1 or ack"
              className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>
      </div>

      {/* Interactive Transition Matrix */}
      <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Transitions
          </h2>
          <span className="text-xs text-slate-500">
            {isMealy
              ? 'Select destination state and output symbol for each transition.'
              : 'Select state output λ(q) and destination state for each input.'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px]">
                <th className="p-3 font-medium text-slate-500 dark:text-slate-400 w-36">State</th>
                {!isMealy && (
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 w-36">Output λ(q)</th>
                )}
                {activeMachine.inputAlphabet.map((a) => (
                  <th key={a} className="p-3 font-medium text-slate-500 dark:text-slate-400">
                    on <span className="font-mono text-slate-800 dark:text-slate-200">{a}</span>
                    <span className="ml-1.5 text-slate-400">{isMealy ? 'next state / output' : 'next state'}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {activeMachine.states.map((q) => {
                const isInitial = q === activeMachine.initialState;
                return (
                  <tr key={q} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-bold text-slate-800 dark:text-slate-200">
                      <span className="flex items-center gap-1.5">
                        {isInitial && (
                          <span className="font-sans font-normal text-slate-400" title="start state">→</span>
                        )}
                        <span>{q}</span>
                      </span>
                    </td>

                    {/* Moore State Output λ(q) Column */}
                    {!isMealy && (
                      <td className="p-3">
                        <select
                          value={(activeMachine as MooreMachine).stateOutputs?.[q] ?? ''}
                          onChange={(e) => handleMooreStateOutputChange(q, e.target.value)}
                          title={stateErrors.get(q)}
                          aria-invalid={stateErrors.has(q)}
                          aria-label={`Output of state ${q}`}
                          className={`${fieldBase} font-semibold text-indigo-700 dark:text-indigo-300 ${stateErrors.has(q) ? errorRing : 'border-slate-300 dark:border-slate-700'}`}
                        >
                          <option value="">Select...</option>
                          {activeMachine.outputAlphabet.map((sym) => (
                            <option key={sym} value={sym}>
                              {sym}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}

                    {/* Transition Cells */}
                    {activeMachine.inputAlphabet.map((a) => {
                      if (isMealy) {
                        const mealy = activeMachine as MealyMachine;
                        const cell = mealy.transitions?.[q]?.[a] || { nextState: null, output: null };

                        const cellError = cellErrors.get(`${q}|${a}`);
                        return (
                          <td key={a} className="p-3" title={cellError}>
                            <div className="flex items-center gap-1.5">
                              {/* Next state */}
                              <select
                                value={cell.nextState ?? ''}
                                onChange={(e) =>
                                  handleTransitionCellChange(q, a, 'nextState', e.target.value)
                                }
                                aria-label={`Next state from ${q} on ${a}`}
                                aria-invalid={!!cellError}
                                className={`${fieldBase} text-slate-800 dark:text-slate-200 ${cellError && !cell.nextState ? errorRing : 'border-slate-300 dark:border-slate-700'}`}
                              >
                                <option value="">— (Halt)</option>
                                {activeMachine.states.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>

                              <span className="text-slate-400">/</span>

                              {/* Output */}
                              <select
                                value={cell.output ?? ''}
                                onChange={(e) =>
                                  handleTransitionCellChange(q, a, 'output', e.target.value)
                                }
                                aria-label={`Output from ${q} on ${a}`}
                                aria-invalid={!!cellError}
                                className={`${fieldBase} font-semibold text-indigo-600 dark:text-indigo-300 ${cellError && (!cell.output || cell.nextState) ? errorRing : 'border-slate-300 dark:border-slate-700'}`}
                              >
                                <option value="">—</option>
                                {activeMachine.outputAlphabet.map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                        );
                      } else {
                        const moore = activeMachine as MooreMachine;
                        const dest = moore.transitions?.[q]?.[a] ?? '';
                        const cellError = cellErrors.get(`${q}|${a}`);

                        return (
                          <td key={a} className="p-3" title={cellError}>
                            <select
                              value={dest ?? ''}
                              onChange={(e) =>
                                handleTransitionCellChange(q, a, 'nextState', e.target.value)
                              }
                              aria-label={`Next state from ${q} on ${a}`}
                              aria-invalid={!!cellError}
                              className={`${fieldBase} text-slate-800 dark:text-slate-200 ${cellError ? errorRing : 'border-slate-300 dark:border-slate-700'}`}
                            >
                              <option value="">— (Halt)</option>
                              {activeMachine.states.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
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

      {/* Validation */}
      <section
        aria-live="polite"
        className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2"
      >
        <div className="flex items-center gap-2 text-[13px]">
          {validationReport.isValid ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="font-medium text-slate-900 dark:text-white">Valid deterministic machine.</span>
              <span className="text-slate-500 dark:text-slate-400">
                Reachable from {activeMachine.initialState}: {validationReport.reachableStates.join(', ')}.
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span className="font-medium text-rose-700 dark:text-rose-300">
                {validationReport.errors.length} problem{validationReport.errors.length > 1 ? 's' : ''} to fix before
                converting
              </span>
              <span className="text-slate-500 dark:text-slate-400">— affected cells are outlined in red.</span>
            </>
          )}
        </div>
        {validationReport.errors.length > 0 && (
          <ul className="space-y-1 pl-6 list-disc marker:text-rose-400 text-[13px] text-rose-800 dark:text-rose-300">
            {validationReport.errors.map((err, idx) => (
              <li key={idx}>{err.message}</li>
            ))}
          </ul>
        )}
        {validationReport.warnings.length > 0 && (
          <ul className="space-y-1 pl-6 list-disc marker:text-amber-400 text-[13px] text-amber-800 dark:text-amber-300">
            {validationReport.warnings.map((warn, idx) => (
              <li key={idx}>{warn.message}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
