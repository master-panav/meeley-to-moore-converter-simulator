/**
 * Automated Unit Tests for String Simulator
 * Verifies simulation on Mealy and Moore machines across empty string,
 * multi-character tokens, and partial-halt conditions.
 */

import { describe, it, expect } from 'vitest';
import { simulateMealy, simulateMoore, simulateMachine } from '../../src/core/simulator';
import { EX_01_MEALY, EX_02_MOORE } from '../../src/core/presets';
import { MealyMachine } from '../../src/core/types';

describe('Simulator Unit Tests', () => {
  it('Epsilon (zero-length input) simulation produces empty transition outputs', () => {
    const mealyTrace = simulateMealy(EX_01_MEALY, []);
    expect(mealyTrace.status).toBe('COMPLETE');
    expect(mealyTrace.rawOutputs).toEqual([]);
    expect(mealyTrace.normalizedTransitionOutputs).toEqual([]);
    expect(mealyTrace.preInputInitialOutput).toBeNull();
    expect(mealyTrace.stateSequence).toEqual(['q0']);

    const mooreTrace = simulateMoore(EX_02_MOORE, []);
    expect(mooreTrace.status).toBe('COMPLETE');
    expect(mooreTrace.rawOutputs).toEqual(['0']); // initial state output at t=0
    expect(mooreTrace.normalizedTransitionOutputs).toEqual([]); // length 0
    expect(mooreTrace.preInputInitialOutput).toBe('0');
    expect(mooreTrace.stateSequence).toEqual(['s0']);
  });

  it('Halts with INVALID_INPUT_SYMBOL on unlisted token', () => {
    const trace = simulateMealy(EX_01_MEALY, ['0', 'invalid_sym', '1']);
    expect(trace.status).toBe('INVALID_INPUT_SYMBOL');
    expect(trace.haltReason).toContain('invalid_sym');
  });

  it('Halts with PARTIAL_HALT on undefined transition in partial machine', () => {
    const partialMealy: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'partial-test',
      name: 'Partial Mealy',
      type: 'MEALY',
      states: ['q0', 'q1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['a', 'b'],
      initialState: 'q0',
      allowPartial: true,
      transitions: {
        q0: {
          '0': { nextState: 'q1', output: 'a' },
          '1': { nextState: null, output: null }, // undefined on 1
        },
        q1: {
          '0': { nextState: 'q0', output: 'b' },
          '1': { nextState: 'q1', output: 'a' },
        },
      },
    };

    const trace = simulateMachine(partialMealy, ['1']);
    expect(trace.status).toBe('PARTIAL_HALT');
    expect(trace.rawOutputs).toEqual([]); // halted immediately on step 1
    expect(trace.steps.length).toBe(1);
    expect(trace.steps[0].toState).toBeNull();
  });
});
