/**
 * Mealy to Moore State-Splitting Conversion Engine
 * Implements dedicated initial state (q0,⊥) construction, incoming output analysis,
 * BFS reachability, step-by-step narration, and state correspondence tracking.
 */

import {
  MealyMachine,
  MooreMachine,
  MealyToMooreResult,
  ConversionStep,
  GeneratedMooreStateInfo,
  NO_OUTPUT_MARKER,
} from './types';
import { findReachableStates } from './validator';

export interface MealyToMooreOptions {
  reachableOnly?: boolean;
}

export function convertMealyToMoore(
  mealy: MealyMachine,
  options: MealyToMooreOptions = {}
): MealyToMooreResult {
  const reachableOnly = options.reachableOnly !== false; // default true
  const steps: ConversionStep[] = [];
  let stepNumber = 1;

  // Step 1: Reachability Analysis on Mealy Machine
  const { reachable, unreachable } = findReachableStates(mealy);
  const activeQ = reachableOnly ? reachable : mealy.states;

  steps.push({
    stepNumber: stepNumber++,
    type: 'REACHABILITY_ANALYSIS',
    title: 'Reachability Analysis',
    explanation: `Identified reachable states from initial state "${mealy.initialState}": {${activeQ.join(
      ', '
    )}}${
      unreachable.length > 0
        ? `. Pruned unreachable state(s): {${unreachable.join(', ')}}.`
        : '.'
    }`,
    highlightOriginalStates: activeQ,
    highlightOriginalEdges: [],
    highlightConvertedStates: [],
    highlightConvertedEdges: [],
  });

  // Step 2: Incoming Output Analysis for each state p in activeQ
  const incomingOutputsByState: Record<string, string[]> = {};
  for (const p of activeQ) {
    incomingOutputsByState[p] = [];
  }

  for (const q of activeQ) {
    const qTrans = mealy.transitions?.[q];
    if (!qTrans) continue;
    for (const a of mealy.inputAlphabet) {
      const cell = qTrans[a];
      if (cell && cell.nextState && cell.output) {
        const dest = cell.nextState;
        if (incomingOutputsByState[dest] && !incomingOutputsByState[dest].includes(cell.output)) {
          incomingOutputsByState[dest].push(cell.output);
        }
      }
    }
  }

  // Sort incoming outputs deterministically by their order in Gamma
  const gammaIndexMap = new Map(mealy.outputAlphabet.map((sym, idx) => [sym, idx]));
  for (const p of activeQ) {
    incomingOutputsByState[p].sort((a, b) => {
      const idxA = gammaIndexMap.has(a) ? gammaIndexMap.get(a)! : 999;
      const idxB = gammaIndexMap.has(b) ? gammaIndexMap.get(b)! : 999;
      return idxA - idxB;
    });
  }

  const incomingSummary = activeQ
    .map((p) => `InOut(${p}) = {${incomingOutputsByState[p].join(', ')}}`)
    .join('; ');

  steps.push({
    stepNumber: stepNumber++,
    type: 'INCOMING_ANALYSIS',
    title: 'Incoming Transition Output Analysis',
    explanation: `Analyzed incoming transitions for each state to determine necessary state splits: ${incomingSummary}.`,
    highlightOriginalStates: activeQ,
    highlightOriginalEdges: [],
    highlightConvertedStates: [],
    highlightConvertedEdges: [],
  });

  // Step 3: Create Dedicated Initial Moore State (q0, ⊥)
  const q0 = mealy.initialState;
  const q0Prime = `(${q0},${NO_OUTPUT_MARKER})`;
  const mooreStates: string[] = [];
  const stateOutputs: Record<string, string> = {};
  const transitions: Record<string, Record<string, string | null>> = {};
  const stateCorrespondence: GeneratedMooreStateInfo[] = [];

  let aliasCounter = 0;

  function registerMooreState(
    origState: string,
    outputSym: string,
    isInitial: boolean
  ): string {
    const stateId = `(${origState},${outputSym})`;
    if (!mooreStates.includes(stateId)) {
      mooreStates.push(stateId);
      stateOutputs[stateId] = outputSym;
      transitions[stateId] = {};
      for (const a of mealy.inputAlphabet) {
        transitions[stateId][a] = null;
      }
      stateCorrespondence.push({
        mooreStateId: stateId,
        aliasId: `M${aliasCounter++}`,
        originalState: origState,
        outputSymbol: outputSym,
        isDedicatedInitial: isInitial,
      });
    }
    return stateId;
  }

  registerMooreState(q0, NO_OUTPUT_MARKER, true);

  steps.push({
    stepNumber: stepNumber++,
    type: 'CREATE_INITIAL_STATE',
    title: `Create Dedicated Initial State ${q0Prime}`,
    explanation: `Created dedicated initial Moore state "${q0Prime}" with pre-input marker λ'(${q0Prime}) = "${NO_OUTPUT_MARKER}". This preserves zero-input output equivalence (no spurious output on ε).`,
    highlightOriginalStates: [q0],
    highlightOriginalEdges: [],
    highlightConvertedStates: [q0Prime],
    highlightConvertedEdges: [],
  });

  // Step 4: Construct State Pairs and Reproduce Outgoing Transitions
  if (reachableOnly) {
    const queue: Array<{ origState: string; outSym: string; stateId: string }> = [
      { origState: q0, outSym: NO_OUTPUT_MARKER, stateId: q0Prime },
    ];
    const seen = new Set<string>([q0Prime]);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const origQ = current.origState;
      const currentStateId = current.stateId;

      for (const a of mealy.inputAlphabet) {
        const cell = mealy.transitions?.[origQ]?.[a];
        if (cell && cell.nextState && cell.output) {
          const dest = cell.nextState;
          const out = cell.output;
          const targetId = `(${dest},${out})`;

          if (!seen.has(targetId)) {
            seen.add(targetId);
            registerMooreState(dest, out, false);
            queue.push({ origState: dest, outSym: out, stateId: targetId });

            steps.push({
              stepNumber: stepNumber++,
              type: 'SPLIT_STATE_CREATED',
              title: `Created Moore State ${targetId}`,
              explanation: `Transition from ${origQ} on input "${a}" emits "${out}" into ${dest}. Created Moore state "${targetId}" with assigned output λ'(${targetId}) = "${out}".`,
              highlightOriginalStates: [origQ, dest],
              highlightOriginalEdges: [{ from: origQ, input: a, to: dest }],
              highlightConvertedStates: [targetId],
              highlightConvertedEdges: [],
            });
          }

          transitions[currentStateId][a] = targetId;

          steps.push({
            stepNumber: stepNumber++,
            type: 'WIRE_TRANSITION',
            title: `Wired Transition δ'(${currentStateId}, "${a}") = ${targetId}`,
            explanation: `Reproduced Mealy transition ${origQ} --${a}/${out}--> ${dest} as Moore transition δ'(${currentStateId}, "${a}") = ${targetId}.`,
            highlightOriginalStates: [origQ, dest],
            highlightOriginalEdges: [{ from: origQ, input: a, to: dest }],
            highlightConvertedStates: [currentStateId, targetId],
            highlightConvertedEdges: [{ from: currentStateId, input: a, to: targetId }],
          });
        }
      }
    }
  } else {
    // Full construction including unreachable states
    for (const p of mealy.states) {
      const inOuts = incomingOutputsByState[p] || [];
      if (inOuts.length === 0 && p !== q0) {
        registerMooreState(p, NO_OUTPUT_MARKER, false);
      } else {
        for (const o of inOuts) {
          registerMooreState(p, o, false);
        }
      }
    }

    // Wire transitions for all registered states
    for (const info of [...stateCorrespondence]) {
      const origQ = info.originalState;
      const sId = info.mooreStateId;

      for (const a of mealy.inputAlphabet) {
        const cell = mealy.transitions?.[origQ]?.[a];
        if (cell && cell.nextState && cell.output) {
          const dest = cell.nextState;
          const out = cell.output;
          const targetId = `(${dest},${out})`;
          transitions[sId][a] = targetId;
        }
      }
    }
  }

  // Step 5: Finalize
  steps.push({
    stepNumber: stepNumber++,
    type: 'CONVERSION_COMPLETE',
    title: 'Mealy to Moore Conversion Complete',
    explanation: `Successfully converted Mealy machine with ${mealy.states.length} states into equivalent Moore machine with ${mooreStates.length} states. Dedicated initial state "${q0Prime}" has in-degree 0.`,
    highlightOriginalStates: mealy.states,
    highlightOriginalEdges: [],
    highlightConvertedStates: mooreStates,
    highlightConvertedEdges: [],
  });

  const convertedMachine: MooreMachine = {
    schemaVersion: '1.0.0',
    id: `${mealy.id}-moore`,
    name: `${mealy.name} (Converted Moore)`,
    description: `Equivalent Moore machine converted from Mealy machine "${mealy.name}" via state-splitting construction.`,
    type: 'MOORE',
    states: mooreStates,
    inputAlphabet: [...mealy.inputAlphabet],
    outputAlphabet: [...mealy.outputAlphabet],
    initialState: q0Prime,
    allowPartial: mealy.allowPartial,
    stateOutputs,
    transitions,
  };

  return {
    direction: 'MEALY_TO_MOORE',
    originalMachine: mealy,
    convertedMachine,
    reachableOnly,
    incomingOutputsByState,
    stateCorrespondence,
    prunedUnreachableMealyStates: unreachable,
    steps,
  };
}
