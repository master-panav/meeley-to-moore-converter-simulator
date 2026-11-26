/**
 * Output Equivalence Verification Suite
 * Implements modulo-initial-state output normalization alignment and
 * bounded exhaustive verification over Σ^<=L with safety capping.
 */

import {
  MealyMachine,
  MooreMachine,
  SingleStringEquivalenceComparison,
  BoundedExhaustiveEquivalenceReport,
  NO_OUTPUT_MARKER,
} from './types';
import { simulateMealy, simulateMoore } from './simulator';

export function compareOnInputString(
  mealy: MealyMachine,
  moore: MooreMachine,
  inputTokens: string[]
): SingleStringEquivalenceComparison {
  const mealyTrace = simulateMealy(mealy, inputTokens);
  const mooreTrace = simulateMoore(moore, inputTokens);

  const mealyOutputs = mealyTrace.rawOutputs;
  const mooreRawOutputs = mooreTrace.rawOutputs;
  const mooreInitialOutput = mooreTrace.preInputInitialOutput ?? NO_OUTPUT_MARKER;
  const moorePostInitialOutputs = mooreTrace.normalizedTransitionOutputs;

  const inputDisplay = inputTokens.length === 0 ? 'ε' : inputTokens.join(' ');

  // Both complete successfully
  if (mealyTrace.status === 'COMPLETE' && mooreTrace.status === 'COMPLETE') {
    let isEquivalent = true;
    let firstMismatchStepIndex: number | null = null;

    if (mealyOutputs.length !== moorePostInitialOutputs.length) {
      isEquivalent = false;
    } else {
      for (let i = 0; i < mealyOutputs.length; i++) {
        if (mealyOutputs[i] !== moorePostInitialOutputs[i]) {
          isEquivalent = false;
          firstMismatchStepIndex = i;
          break;
        }
      }
    }

    let explanation: string;
    if (inputTokens.length === 0) {
      explanation = `On ε (empty string): Mealy emits [] (length 0). Moore emits raw [${mooreInitialOutput}] at t=0, which normalizes to post-initial [] (length 0). Equivalent.`;
    } else if (isEquivalent) {
      explanation = `Outputs match on all ${inputTokens.length} steps: Mealy [${mealyOutputs.join(
        ', '
      )}] == Moore post-initial [${moorePostInitialOutputs.join(', ')}]. Moore initial pre-input output was "${mooreInitialOutput}".`;
    } else {
      explanation = `Output mismatch at step ${(firstMismatchStepIndex ?? 0) + 1}: Mealy emitted "${
        mealyOutputs[firstMismatchStepIndex ?? 0]
      }" vs. Moore post-initial emitted "${
        moorePostInitialOutputs[firstMismatchStepIndex ?? 0]
      }".`;
    }

    return {
      inputTokens,
      inputDisplay,
      isEquivalent,
      mealyStatus: mealyTrace.status,
      mooreStatus: mooreTrace.status,
      mealyOutputs,
      mooreRawOutputs,
      mooreInitialOutput,
      moorePostInitialOutputs,
      firstMismatchStepIndex,
      explanation,
    };
  }

  // Input contains a symbol outside Σ: neither machine processes it, so nothing was compared.
  // (Previously this fell through to the "both halted consistently" branch and was reported as equivalent.)
  if (mealyTrace.status === 'INVALID_INPUT_SYMBOL' || mooreTrace.status === 'INVALID_INPUT_SYMBOL') {
    const unknown = inputTokens.filter((t) => !mealy.inputAlphabet.includes(t));
    return {
      inputTokens,
      inputDisplay,
      isEquivalent: false,
      mealyStatus: mealyTrace.status,
      mooreStatus: mooreTrace.status,
      mealyOutputs,
      mooreRawOutputs,
      mooreInitialOutput,
      moorePostInitialOutputs,
      firstMismatchStepIndex: null,
      explanation: `Input symbol(s) ${unknown.map((t) => `"${t}"`).join(', ')} not in the input alphabet Σ = {${mealy.inputAlphabet.join(
        ', '
      )}}; outputs were not compared.`,
    };
  }

  // Handle partial halts (undefined transitions)
  if (mealyTrace.status !== 'COMPLETE' || mooreTrace.status !== 'COMPLETE') {
    const isBothHaltedSame =
      mealyTrace.status === mooreTrace.status &&
      mealyTrace.steps.length === mooreTrace.steps.length &&
      mealyOutputs.every((o, i) => o === moorePostInitialOutputs[i]);

    return {
      inputTokens,
      inputDisplay,
      isEquivalent: isBothHaltedSame,
      mealyStatus: mealyTrace.status,
      mooreStatus: mooreTrace.status,
      mealyOutputs,
      mooreRawOutputs,
      mooreInitialOutput,
      moorePostInitialOutputs,
      firstMismatchStepIndex: null,
      explanation: isBothHaltedSame
        ? `Both machines halted consistently at step ${mealyTrace.steps.length}. Partial equivalence preserved.`
        : `Execution status mismatch: Mealy was "${mealyTrace.status}" while Moore was "${mooreTrace.status}".`,
    };
  }

  return {
    inputTokens,
    inputDisplay,
    isEquivalent: false,
    mealyStatus: mealyTrace.status,
    mooreStatus: mooreTrace.status,
    mealyOutputs,
    mooreRawOutputs,
    mooreInitialOutput,
    moorePostInitialOutputs,
    firstMismatchStepIndex: null,
    explanation: 'Simulation failed to complete.',
  };
}

export function runBoundedExhaustiveCheck(
  mealy: MealyMachine,
  moore: MooreMachine,
  maxLengthBound: number,
  maxStringsCap: number = 2048
): BoundedExhaustiveEquivalenceReport {
  const sigma = mealy.inputAlphabet;
  const moorePreInputInitialOutput = moore.stateOutputs?.[moore.initialState] ?? NO_OUTPUT_MARKER;

  const results: SingleStringEquivalenceComparison[] = [];
  let cappedBySafetyLimit = false;

  // BFS generation of all strings in Sigma^0, Sigma^1, ..., Sigma^maxLengthBound
  const queue: string[][] = [[]]; // start with epsilon
  let processedCount = 0;

  while (queue.length > 0) {
    if (processedCount >= maxStringsCap) {
      cappedBySafetyLimit = true;
      break;
    }

    const currentString = queue.shift()!;
    const comparison = compareOnInputString(mealy, moore, currentString);
    results.push(comparison);
    processedCount++;

    if (currentString.length < maxLengthBound) {
      for (const sym of sigma) {
        if (queue.length + processedCount < maxStringsCap * 2) {
          queue.push([...currentString, sym]);
        }
      }
    }
  }

  let passedCount = 0;
  let failedCount = 0;
  let firstFailure: SingleStringEquivalenceComparison | null = null;

  for (const r of results) {
    if (r.isEquivalent) {
      passedCount++;
    } else {
      failedCount++;
      if (!firstFailure) {
        firstFailure = r;
      }
    }
  }

  return {
    maxLengthBound,
    totalStringsTested: results.length,
    passedCount,
    failedCount,
    allEquivalent: failedCount === 0,
    cappedBySafetyLimit,
    moorePreInputInitialOutput,
    results,
    firstFailure,
  };
}
