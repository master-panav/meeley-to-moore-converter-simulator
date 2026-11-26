/**
 * Moore to Mealy Output-Projection Conversion Engine
 * Implements destination-state output projection λ'(q, a) = λ(δ(q, a)),
 * captures preInputInitialOutput metadata, and generates step narration.
 */

import {
  MooreMachine,
  MealyMachine,
  MooreToMealyResult,
  MooreToMealyProjectionRow,
  ConversionStep,
  MealyTransitionCell,
  NO_OUTPUT_MARKER,
} from './types';
import { findReachableStates } from './validator';

export interface MooreToMealyOptions {
  pruneUnreachable?: boolean;
}

export function convertMooreToMealy(
  moore: MooreMachine,
  options: MooreToMealyOptions = {}
): MooreToMealyResult {
  const pruneUnreachable = options.pruneUnreachable === true;
  const steps: ConversionStep[] = [];
  let stepNumber = 1;

  // Step 1: Reachability inspection & capture initial state output
  const { reachable, unreachable } = findReachableStates(moore);
  const activeQ = pruneUnreachable ? reachable : moore.states;
  const preInputInitialOutput = moore.stateOutputs?.[moore.initialState] ?? NO_OUTPUT_MARKER;

  steps.push({
    stepNumber: stepNumber++,
    type: 'CAPTURE_INITIAL_OUTPUT',
    title: `Capture Pre-Input Initial Output: λ(${moore.initialState}) = ${preInputInitialOutput}`,
    explanation: `Preserved initial state output λ(${moore.initialState}) = "${preInputInitialOutput}" as pre-input metadata. In a Mealy machine, outputs are produced only during edge transitions, so initial output at t=0 is retained for equivalence comparison.`,
    highlightOriginalStates: [moore.initialState],
    highlightOriginalEdges: [],
    highlightConvertedStates: [moore.initialState],
    highlightConvertedEdges: [],
  });

  // Step 2: Initialize Mealy transitions and project destination outputs
  const transitions: Record<string, Record<string, MealyTransitionCell>> = {};
  const projectionRows: MooreToMealyProjectionRow[] = [];

  for (const q of activeQ) {
    transitions[q] = {};
    for (const a of moore.inputAlphabet) {
      transitions[q][a] = { nextState: null, output: null };

      const dest = moore.transitions?.[q]?.[a];
      if (dest !== null && dest !== undefined && dest !== '') {
        if (!pruneUnreachable || reachable.includes(dest)) {
          const destOutput = moore.stateOutputs?.[dest] ?? '';
          transitions[q][a] = {
            nextState: dest,
            output: destOutput,
          };

          projectionRows.push({
            sourceState: q,
            inputSymbol: a,
            destinationState: dest,
            destinationStateOutput: destOutput,
          });

          steps.push({
            stepNumber: stepNumber++,
            type: 'PROJECT_TRANSITION_OUTPUT',
            title: `Project Output for (${q}, "${a}") -> ${dest}`,
            explanation: `Moore destination state "${dest}" has output λ(${dest}) = "${destOutput}". Created Mealy transition ${q} --${a}/${destOutput}--> ${dest} using destination output rule.`,
            highlightOriginalStates: [q, dest],
            highlightOriginalEdges: [{ from: q, input: a, to: dest }],
            highlightConvertedStates: [q, dest],
            highlightConvertedEdges: [{ from: q, input: a, to: dest }],
          });
        }
      }
    }
  }

  // Step 3: Finalize
  steps.push({
    stepNumber: stepNumber++,
    type: 'CONVERSION_COMPLETE',
    title: 'Moore to Mealy Conversion Complete',
    explanation: `Completed Moore-to-Mealy conversion preserving ${activeQ.length} states. State set Q' = Q and transition structure are preserved identically.`,
    highlightOriginalStates: activeQ,
    highlightOriginalEdges: [],
    highlightConvertedStates: activeQ,
    highlightConvertedEdges: [],
  });

  // Output alphabet: clean out ⊥ if present
  const outputAlphabet = moore.outputAlphabet.filter((o) => o !== NO_OUTPUT_MARKER);

  const convertedMachine: MealyMachine = {
    schemaVersion: '1.0.0',
    id: `${moore.id}-mealy`,
    name: `${moore.name} (Converted Mealy)`,
    description: `Equivalent Mealy machine converted from Moore machine "${moore.name}" via destination-state output projection.`,
    type: 'MEALY',
    states: [...activeQ],
    inputAlphabet: [...moore.inputAlphabet],
    outputAlphabet,
    initialState: moore.initialState,
    allowPartial: moore.allowPartial,
    transitions,
  };

  return {
    direction: 'MOORE_TO_MEALY',
    originalMachine: moore,
    convertedMachine,
    pruneUnreachable,
    preInputInitialOutput,
    projectionRows,
    prunedUnreachableMooreStates: unreachable,
    steps,
  };
}
