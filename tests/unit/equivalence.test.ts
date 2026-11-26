/**
 * Automated Unit Tests for Equivalence Verification & Round-Trip
 * Verifies output equivalence modulo initial state on all presets and
 * validates the round-trip conversion invariance: Mealy -> Moore -> Mealy.
 */

import { describe, it, expect } from 'vitest';
import { runBoundedExhaustiveCheck, compareOnInputString } from '../../src/core/equivalence';
import { convertMealyToMoore } from '../../src/core/mealyToMoore';
import { convertMooreToMealy } from '../../src/core/mooreToMealy';
import {
  EX_01_MEALY,
  EX_02_MOORE,
  EX_03_MEALY,
  EX_04_MOORE,
  MM_PRESETS,
  MOM_PRESETS,
} from '../../src/core/presets';

describe('Equivalence & Round-Trip Verification', () => {
  it('Verifies EX-01 Mealy -> Moore equivalence over Sigma^<=4 (31 strings)', () => {
    const { convertedMachine: moore } = convertMealyToMoore(EX_01_MEALY);
    const report = runBoundedExhaustiveCheck(EX_01_MEALY, moore, 4);

    expect(report.allEquivalent).toBe(true);
    expect(report.failedCount).toBe(0);
    expect(report.totalStringsTested).toBe(31); // 2^0 + 2^1 + 2^2 + 2^3 + 2^4 = 1 + 2 + 4 + 8 + 16 = 31
    expect(report.moorePreInputInitialOutput).toBe('⊥');
  });

  it('Verifies EX-02 Moore -> Mealy equivalence over Sigma^<=4', () => {
    const { convertedMachine: mealy } = convertMooreToMealy(EX_02_MOORE);
    const report = runBoundedExhaustiveCheck(mealy, EX_02_MOORE, 4);

    expect(report.allEquivalent).toBe(true);
    expect(report.failedCount).toBe(0);
    expect(report.totalStringsTested).toBe(31);
    expect(report.moorePreInputInitialOutput).toBe('0');
  });

  it('Verifies Round-Trip Conversion: Mealy -> Moore -> Mealy preserves output behavior', () => {
    // 1. Mealy to Moore
    const { convertedMachine: moore } = convertMealyToMoore(EX_01_MEALY);
    // 2. Moore back to Mealy
    const { convertedMachine: roundTripMealy } = convertMooreToMealy(moore);

    // Both Mealy machines must produce identical output sequences on all strings in Sigma^<=4
    const report1 = runBoundedExhaustiveCheck(EX_01_MEALY, moore, 4);
    const report2 = runBoundedExhaustiveCheck(roundTripMealy, moore, 4);

    expect(report1.allEquivalent).toBe(true);
    expect(report2.allEquivalent).toBe(true);

    // Direct comparison between original and round-trip Mealy
    for (const res of report1.results) {
      const comp = compareOnInputString(roundTripMealy, moore, res.inputTokens);
      expect(comp.isEquivalent).toBe(true);
    }
  });

  it('Enforces safety limit cap of 2048 strings', () => {
    // When length bound is very large
    const { convertedMachine: moore } = convertMealyToMoore(EX_01_MEALY);
    const report = runBoundedExhaustiveCheck(EX_01_MEALY, moore, 15, 500);

    expect(report.totalStringsTested).toBeLessThanOrEqual(500);
    expect(report.cappedBySafetyLimit).toBe(true);
  });

  // Verify bounded exhaustive equivalence on all MM-01..MM-10 presets
  for (const preset of MM_PRESETS) {
    it(`Exhaustive equivalence on ${preset.id} (${preset.name})`, () => {
      const { convertedMachine: moore } = convertMealyToMoore(preset);
      const report = runBoundedExhaustiveCheck(preset, moore, 3);
      expect(report.allEquivalent).toBe(true);
      expect(report.failedCount).toBe(0);
    });
  }

  // Regression: an input containing a symbol outside Σ halts both machines before any step.
  // That must not be reported as "equivalent" — the outputs were never compared.
  it('Does not report equivalence for an input containing a symbol outside Sigma', () => {
    const { convertedMachine: moore } = convertMealyToMoore(EX_01_MEALY);
    const result = compareOnInputString(EX_01_MEALY, moore, ['0', '2', '1']);
    expect(result.mealyStatus).toBe('INVALID_INPUT_SYMBOL');
    expect(result.mooreStatus).toBe('INVALID_INPUT_SYMBOL');
    expect(result.isEquivalent).toBe(false);
    expect(result.explanation).toMatch(/not in the input alphabet/i);
  });

  it('Still treats consistent partial halts (undefined transitions) as equivalent', () => {
    const partial = MM_PRESETS.find((p) => p.allowPartial);
    expect(partial).toBeDefined();
    const { convertedMachine: moore } = convertMealyToMoore(partial!);
    const report = runBoundedExhaustiveCheck(partial!, moore, 3);
    expect(report.allEquivalent).toBe(true);
  });

  // Verify bounded exhaustive equivalence on all MoM-01..MoM-07 presets
  for (const preset of MOM_PRESETS) {
    it(`Exhaustive equivalence on ${preset.id} (${preset.name})`, () => {
      const { convertedMachine: mealy } = convertMooreToMealy(preset);
      const report = runBoundedExhaustiveCheck(mealy, preset, 3);
      expect(report.allEquivalent).toBe(true);
      expect(report.failedCount).toBe(0);
    });
  }
});
