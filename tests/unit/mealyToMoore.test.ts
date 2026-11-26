/**
 * Automated Unit Tests for Mealy to Moore Conversion
 * Covers MM-01 through MM-10 and EX-01, EX-03
 */

import { describe, it, expect } from 'vitest';
import { convertMealyToMoore } from '../../src/core/mealyToMoore';
import { simulateMoore, simulateMealy } from '../../src/core/simulator';
import { tokenizeInputString } from '../../src/core/tokenizer';
import {
  MM_PRESETS,
  EX_01_MEALY,
  EX_03_MEALY,
  transformFixtureMealy,
} from '../../src/core/presets';
import rawFixtures from '../../src/fixtures/test_vectors_verified.json';

describe('Mealy to Moore Conversion (MM-01 to MM-10 & EX-01, EX-03)', () => {
  // Test EX-01 walkthrough
  it('EX-01: Correctly converts 3-state Mealy to 6-state Moore with dedicated (q0,⊥) and returning copies', () => {
    const result = convertMealyToMoore(EX_01_MEALY);
    const moore = result.convertedMachine;

    expect(moore.initialState).toBe('(q0,⊥)');
    expect(moore.stateOutputs['(q0,⊥)']).toBe('⊥');
    expect(moore.states).toContain('(q0,⊥)');
    expect(moore.states).toContain('(q1,a)');
    expect(moore.states).toContain('(q2,b)');
    expect(moore.states).toContain('(q1,b)');
    expect(moore.states).toContain('(q0,a)');
    expect(moore.states).toContain('(q0,b)');
    expect(moore.states.length).toBe(6);

    // Verify trace on "00110"
    const inputTokens = ['0', '0', '1', '1', '0'];
    const mealyTrace = simulateMealy(EX_01_MEALY, inputTokens);
    const mooreTrace = simulateMoore(moore, inputTokens);

    expect(mealyTrace.rawOutputs).toEqual(['a', 'b', 'a', 'b', 'a']);
    expect(mooreTrace.rawOutputs).toEqual(['⊥', 'a', 'b', 'a', 'b', 'a']);
    expect(mooreTrace.normalizedTransitionOutputs).toEqual(mealyTrace.rawOutputs);
  });

  // Test EX-03 walkthrough
  it("EX-03: Two's complement rising edge Mealy machine converts to 4-state Moore machine", () => {
    const result = convertMealyToMoore(EX_03_MEALY);
    const moore = result.convertedMachine;

    expect(moore.initialState).toBe('(A,⊥)');
    expect(moore.stateOutputs['(A,⊥)']).toBe('⊥');
    expect(moore.states.length).toBe(4);
    expect(moore.states).toContain('(A,⊥)');
    expect(moore.states).toContain('(A,0)');
    expect(moore.states).toContain('(B,1)');
    expect(moore.states).toContain('(B,0)');

    // Verify on "0100"
    const inputTokens = ['0', '1', '0', '0'];
    const mealyTrace = simulateMealy(EX_03_MEALY, inputTokens);
    const mooreTrace = simulateMoore(moore, inputTokens);

    expect(mealyTrace.rawOutputs).toEqual(['0', '1', '1', '1']);
    expect(mooreTrace.rawOutputs).toEqual(['⊥', '0', '1', '1', '1']);
    expect(mooreTrace.normalizedTransitionOutputs).toEqual(mealyTrace.rawOutputs);
  });

  // Test all 10 verified test cases MM-01 through MM-10
  for (const rawTest of rawFixtures.mealyToMoore) {
    it(`${rawTest.id}: ${rawTest.title}`, () => {
      const mealy = transformFixtureMealy(rawTest);
      const result = convertMealyToMoore(mealy);
      const moore = result.convertedMachine;

      // Verify dedicated initial state exists and has output '⊥'
      expect(moore.initialState).toBe(rawTest.expectedMoore.q0);
      expect(moore.stateOutputs[moore.initialState]).toBe('⊥');

      // Verify all expected Moore states exist
      const expectedStates = new Set(rawTest.expectedMoore.Q);
      const actualStates = new Set(moore.states);
      expect(actualStates).toEqual(expectedStates);

      // Verify state outputs match expected
      for (const [s, expectedOut] of Object.entries(rawTest.expectedMoore.lam)) {
        expect(moore.stateOutputs[s]).toBe(expectedOut);
      }

      // Verify sample runs output equivalence
      for (const sample of rawTest.sampleRuns) {
        const inputTokens = Array.isArray(sample.input)
          ? sample.input
          : tokenizeInputString(sample.input, mealy.inputAlphabet).tokens;

        const mealyTrace = simulateMealy(mealy, inputTokens);
        const mooreTrace = simulateMoore(moore, inputTokens);

        const expectedMealyOutTokens = Array.isArray((sample as any).mealy_outputs)
          ? (sample as any).mealy_outputs
          : (sample as any).expectedOutput === ''
          ? []
          : tokenizeInputString((sample as any).expectedOutput, mealy.outputAlphabet).tokens;

        expect(mealyTrace.rawOutputs).toEqual(expectedMealyOutTokens);
        expect(mooreTrace.normalizedTransitionOutputs).toEqual(mealyTrace.rawOutputs);
        expect(mooreTrace.preInputInitialOutput).toBe('⊥');
      }
    });
  }
});
