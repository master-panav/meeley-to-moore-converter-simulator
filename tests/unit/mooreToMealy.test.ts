/**
 * Automated Unit Tests for Moore to Mealy Conversion
 * Covers MoM-01 through MoM-07 and EX-02, EX-04
 */

import { describe, it, expect } from 'vitest';
import { convertMooreToMealy } from '../../src/core/mooreToMealy';
import { simulateMoore, simulateMealy } from '../../src/core/simulator';
import { tokenizeInputString } from '../../src/core/tokenizer';
import {
  EX_02_MOORE,
  EX_04_MOORE,
  transformFixtureMoore,
} from '../../src/core/presets';
import rawFixtures from '../../src/fixtures/test_vectors_verified.json';

describe('Moore to Mealy Conversion (MoM-01 to MoM-07 & EX-02, EX-04)', () => {
  // EX-02: Sequence 01 detector
  it('EX-02: Correctly converts 3-state Moore to 3-state Mealy preserving preInputInitialOutput', () => {
    const result = convertMooreToMealy(EX_02_MOORE);
    const mealy = result.convertedMachine;

    expect(mealy.states).toEqual(EX_02_MOORE.states);
    expect(mealy.initialState).toBe(EX_02_MOORE.initialState);
    expect(result.preInputInitialOutput).toBe('0');

    // Verify destination output rule:
    // (s0, 0) -> s1 with output lambda(s1) = 0
    expect(mealy.transitions.s0['0'].nextState).toBe('s1');
    expect(mealy.transitions.s0['0'].output).toBe('0');

    // (s1, 1) -> s2 with output lambda(s2) = 1
    expect(mealy.transitions.s1['1'].nextState).toBe('s2');
    expect(mealy.transitions.s1['1'].output).toBe('1');

    // Verify execution on "00101"
    const inputTokens = ['0', '0', '1', '0', '1'];
    const mooreTrace = simulateMoore(EX_02_MOORE, inputTokens);
    const mealyTrace = simulateMealy(mealy, inputTokens);

    expect(mooreTrace.rawOutputs).toEqual(['0', '0', '0', '1', '0', '1']);
    expect(mooreTrace.normalizedTransitionOutputs).toEqual(['0', '0', '1', '0', '1']);
    expect(mealyTrace.rawOutputs).toEqual(['0', '0', '1', '0', '1']);
    expect(mealyTrace.rawOutputs).toEqual(mooreTrace.normalizedTransitionOutputs);
  });

  // EX-04: Modulo-3 counter
  it('EX-04: Modulo-3 counter with multi-character remainder outputs converts correctly', () => {
    const result = convertMooreToMealy(EX_04_MOORE);
    const mealy = result.convertedMachine;

    expect(mealy.states.length).toBe(3);
    expect(result.preInputInitialOutput).toBe('rem0');

    // Verify on "101" (binary 5 = 2 mod 3)
    const inputTokens = ['1', '0', '1'];
    const mooreTrace = simulateMoore(EX_04_MOORE, inputTokens);
    const mealyTrace = simulateMealy(mealy, inputTokens);

    expect(mooreTrace.rawOutputs).toEqual(['rem0', 'rem1', 'rem2', 'rem2']);
    expect(mooreTrace.normalizedTransitionOutputs).toEqual(['rem1', 'rem2', 'rem2']);
    expect(mealyTrace.rawOutputs).toEqual(mooreTrace.normalizedTransitionOutputs);
  });

  // Test all 7 verified test cases MoM-01 through MoM-07
  for (const rawTest of rawFixtures.mooreToMealy) {
    it(`${rawTest.id}: ${rawTest.title}`, () => {
      const moore = transformFixtureMoore(rawTest);
      const result = convertMooreToMealy(moore);
      const mealy = result.convertedMachine;

      // Q and q0 preserved
      expect(mealy.states).toEqual(rawTest.expectedMealy.Q);
      expect(mealy.initialState).toBe(rawTest.expectedMealy.q0);

      // Verify destination-state output projection on all defined transitions
      for (const q of moore.states) {
        for (const a of moore.inputAlphabet) {
          const expectedNext = (rawTest.expectedMealy.delta as any)?.[q]?.[a] ?? null;
          const expectedOut = (rawTest.expectedMealy.lam as any)?.[q]?.[a] ?? null;

          expect(mealy.transitions[q][a].nextState).toBe(expectedNext);
          expect(mealy.transitions[q][a].output).toBe(expectedOut);
        }
      }

      // Verify sample runs
      for (const sample of rawTest.sampleRuns) {
        const inputTokens = Array.isArray(sample.input)
          ? sample.input
          : tokenizeInputString(sample.input, moore.inputAlphabet).tokens;

        const mooreTrace = simulateMoore(moore, inputTokens);
        const mealyTrace = simulateMealy(mealy, inputTokens);

        const expectedMealyTokens = Array.isArray((sample as any).mealy_outputs)
          ? (sample as any).mealy_outputs
          : (sample as any).expectedMealy === ''
          ? []
          : tokenizeInputString((sample as any).expectedMealy, mealy.outputAlphabet).tokens;

        expect(mealyTrace.rawOutputs).toEqual(expectedMealyTokens);
        expect(mealyTrace.rawOutputs).toEqual(mooreTrace.normalizedTransitionOutputs);
      }
    });
  }
});
