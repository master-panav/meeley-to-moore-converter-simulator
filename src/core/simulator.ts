/**
 * Deterministic Automata String Simulator
 * Simulates input token sequences on Mealy or Moore machines and computes
 * raw outputs, preInputInitialOutput, and normalized transition outputs.
 */

import {
  AutomatonMachine,
  MealyMachine,
  MooreMachine,
  SimulationTrace,
  SimulationStepRecord,
  NO_OUTPUT_MARKER,
} from './types';

export function simulateMealy(
  mealy: MealyMachine,
  inputTokens: string[]
): SimulationTrace {
  const q0 = mealy.initialState;
  const stateSequence: string[] = [q0];
  const rawOutputs: string[] = [];
  const normalizedTransitionOutputs: string[] = [];
  const steps: SimulationStepRecord[] = [];
  const alphabetSet = new Set(mealy.inputAlphabet);

  let currentState = q0;
  let status: SimulationTrace['status'] = 'COMPLETE';
  let haltReason: string | undefined = undefined;

  for (let i = 0; i < inputTokens.length; i++) {
    const symbol = inputTokens[i];

    if (!alphabetSet.has(symbol)) {
      status = 'INVALID_INPUT_SYMBOL';
      haltReason = `Input symbol "${symbol}" at index ${i} is not a member of input alphabet Σ.`;
      break;
    }

    const cell = mealy.transitions?.[currentState]?.[symbol];
    if (!cell || cell.nextState === null || cell.output === null) {
      status = 'PARTIAL_HALT';
      haltReason = `Machine halted at state "${currentState}" because transition δ(${currentState}, "${symbol}") is undefined.`;
      steps.push({
        stepIndex: i + 1,
        inputSymbol: symbol,
        fromState: currentState,
        toState: null,
        emittedOutput: null,
        accumulatedOutputs: [...rawOutputs],
      });
      break;
    }

    const nextState = cell.nextState;
    const output = cell.output;

    currentState = nextState;
    stateSequence.push(currentState);
    rawOutputs.push(output);
    normalizedTransitionOutputs.push(output);

    steps.push({
      stepIndex: i + 1,
      inputSymbol: symbol,
      fromState: stateSequence[i],
      toState: currentState,
      emittedOutput: output,
      accumulatedOutputs: [...rawOutputs],
    });
  }

  return {
    machineType: 'MEALY',
    inputTokens,
    status,
    haltReason,
    initialState: q0,
    preInputInitialOutput: null, // Mealy has no pre-input output at t=0
    stateSequence,
    rawOutputs,
    normalizedTransitionOutputs,
    steps,
    finalState: currentState,
  };
}

export function simulateMoore(
  moore: MooreMachine,
  inputTokens: string[]
): SimulationTrace {
  const q0 = moore.initialState;
  const initialOutput = moore.stateOutputs?.[q0] ?? NO_OUTPUT_MARKER;

  const stateSequence: string[] = [q0];
  const rawOutputs: string[] = [initialOutput]; // t=0 initial state output
  const normalizedTransitionOutputs: string[] = [];
  const steps: SimulationStepRecord[] = [];
  const alphabetSet = new Set(moore.inputAlphabet);

  let currentState = q0;
  let status: SimulationTrace['status'] = 'COMPLETE';
  let haltReason: string | undefined = undefined;

  for (let i = 0; i < inputTokens.length; i++) {
    const symbol = inputTokens[i];

    if (!alphabetSet.has(symbol)) {
      status = 'INVALID_INPUT_SYMBOL';
      haltReason = `Input symbol "${symbol}" at index ${i} is not a member of input alphabet Σ.`;
      break;
    }

    const nextState = moore.transitions?.[currentState]?.[symbol];
    if (nextState === null || nextState === undefined) {
      status = 'PARTIAL_HALT';
      haltReason = `Machine halted at state "${currentState}" because transition δ(${currentState}, "${symbol}") is undefined.`;
      steps.push({
        stepIndex: i + 1,
        inputSymbol: symbol,
        fromState: currentState,
        toState: null,
        emittedOutput: null,
        accumulatedOutputs: [...rawOutputs],
      });
      break;
    }

    currentState = nextState;
    stateSequence.push(currentState);

    const emitted = moore.stateOutputs?.[currentState] ?? '';
    rawOutputs.push(emitted);
    normalizedTransitionOutputs.push(emitted);

    steps.push({
      stepIndex: i + 1,
      inputSymbol: symbol,
      fromState: stateSequence[i],
      toState: currentState,
      emittedOutput: emitted,
      accumulatedOutputs: [...rawOutputs],
    });
  }

  return {
    machineType: 'MOORE',
    inputTokens,
    status,
    haltReason,
    initialState: q0,
    preInputInitialOutput: initialOutput,
    stateSequence,
    rawOutputs,
    normalizedTransitionOutputs,
    steps,
    finalState: currentState,
  };
}

export function simulateMachine(
  machine: AutomatonMachine,
  inputTokens: string[]
): SimulationTrace {
  if (machine.type === 'MEALY') {
    return simulateMealy(machine as MealyMachine, inputTokens);
  } else {
    return simulateMoore(machine as MooreMachine, inputTokens);
  }
}
