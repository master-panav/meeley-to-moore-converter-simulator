/**
 * Automated Unit Tests for Automata Validator
 * Verifies all 9 validation scenarios VAL-01 through VAL-09
 */

import { describe, it, expect } from 'vitest';
import { validateMachine, findReachableStates } from '../../src/core/validator';
import { MealyMachine, MooreMachine } from '../../src/core/types';
import { tokenizeInputString } from '../../src/core/tokenizer';
import { parseAndValidateMachineJson } from '../../src/core/serializer';
import { ALL_PRESETS } from '../../src/core/presets';

describe('Validator Unit Tests (VAL-01 to VAL-09)', () => {
  it('VAL-01: Rejects duplicate state identifiers with ERR_DUPLICATE_STATE', () => {
    const invalidMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-01-dup',
      name: 'Duplicate State Machine',
      type: 'MEALY',
      states: ['q0', 'q1', 'q0'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q0',
      transitions: {
        q0: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    const report = validateMachine(invalidMachine);
    expect(report.isValid).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_DUPLICATE_STATE')).toBe(true);
  });

  it('VAL-02: Rejects invalid or missing initial state with ERR_INVALID_INITIAL_STATE', () => {
    const invalidMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-02-init',
      name: 'Invalid Initial State Machine',
      type: 'MEALY',
      states: ['q0', 'q1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q99',
      transitions: {
        q0: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    const report = validateMachine(invalidMachine);
    expect(report.isValid).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_INVALID_INITIAL_STATE')).toBe(true);
  });

  it('VAL-03: Rejects unknown destination state with ERR_UNKNOWN_STATE_REF', () => {
    const invalidMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-03-ghost',
      name: 'Ghost State Transition Machine',
      type: 'MEALY',
      states: ['q0', 'q1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q0',
      transitions: {
        q0: {
          '0': { nextState: 'q_ghost', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    const report = validateMachine(invalidMachine);
    expect(report.isValid).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_UNKNOWN_STATE_REF')).toBe(true);
  });

  it('VAL-04: Rejects unknown symbol references with ERR_UNKNOWN_SYMBOL_REF', () => {
    const invalidMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-04-sym',
      name: 'Unknown Output Symbol Machine',
      type: 'MEALY',
      states: ['q0', 'q1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q0',
      transitions: {
        q0: {
          '0': { nextState: 'q0', output: 'UNKNOWN_OUTPUT' },
          '1': { nextState: 'q1', output: '1' },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    const report = validateMachine(invalidMachine);
    expect(report.isValid).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_UNKNOWN_SYMBOL_REF')).toBe(true);
  });

  it('VAL-05: Missing transitions blocked in Complete Mode; permitted with warning in Partial Mode', () => {
    const incompleteMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-05-partial',
      name: 'Partial Transition Machine',
      type: 'MEALY',
      states: ['q0', 'q1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q0',
      allowPartial: false,
      transitions: {
        q0: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: null, output: null },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    // When allowPartial is false
    const reportComplete = validateMachine(incompleteMachine);
    expect(reportComplete.isValid).toBe(false);
    expect(reportComplete.errors.some((e) => e.code === 'ERR_MISSING_TRANSITION')).toBe(true);

    // When allowPartial is true
    incompleteMachine.allowPartial = true;
    const reportPartial = validateMachine(incompleteMachine);
    expect(reportPartial.isValid).toBe(true);
    expect(reportPartial.warnings.some((w) => w.code === 'WARN_PARTIAL_MACHINE')).toBe(true);
  });

  it('VAL-06: Schema validator rejects invalid machine structures', () => {
    const invalidJson = JSON.stringify({
      schemaVersion: '1.0.0',
      type: 'MEALY',
      // missing states and transitions
    });

    const parsed = parseAndValidateMachineJson(invalidJson);
    expect(parsed.success).toBe(false);
  });

  it('VAL-07: Malformed JSON strings return ERR_INVALID_JSON', () => {
    const malformed = '{ bad json string ';
    const parsed = parseAndValidateMachineJson(malformed);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.errors.some((e) => e.code === 'ERR_INVALID_JSON')).toBe(true);
    }
  });

  it('VAL-08: Empty state/alphabet sets return ERR_EMPTY_STATES, ERR_EMPTY_SIGMA, ERR_EMPTY_GAMMA', () => {
    const emptyMachine: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'val-08-empty',
      name: 'Empty Machine',
      type: 'MEALY',
      states: [],
      inputAlphabet: [],
      outputAlphabet: [],
      initialState: '',
      transitions: {},
    };

    const report = validateMachine(emptyMachine);
    expect(report.isValid).toBe(false);
    expect(report.errors.some((e) => e.code === 'ERR_EMPTY_STATES')).toBe(true);
    expect(report.errors.some((e) => e.code === 'ERR_EMPTY_SIGMA')).toBe(true);
    expect(report.errors.some((e) => e.code === 'ERR_EMPTY_GAMMA')).toBe(true);
  });

  it('VAL-09: Multi-character states and alphabet symbols parsed atomically without splitting', () => {
    const tokenResult = tokenizeInputString('req_in ack_ok', ['req_in', 'ack_ok']);
    expect(tokenResult.valid).toBe(true);
    expect(tokenResult.tokens).toEqual(['req_in', 'ack_ok']);
    expect(tokenResult.tokens.length).toBe(2); // exactly 2 tokens, not 13 characters!
  });

  it('Detects unreachable states and emits WARN_UNREACHABLE_STATES', () => {
    const machineWithUnreachable: MealyMachine = {
      schemaVersion: '1.0.0',
      id: 'reach-test',
      name: 'Unreachable Test',
      type: 'MEALY',
      states: ['q0', 'q1', 'q_unreachable'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 'q0',
      transitions: {
        q0: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
        q1: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
        q_unreachable: {
          '0': { nextState: 'q0', output: '0' },
          '1': { nextState: 'q1', output: '1' },
        },
      },
    };

    const { reachable, unreachable } = findReachableStates(machineWithUnreachable);
    expect(reachable).toEqual(['q0', 'q1']);
    expect(unreachable).toEqual(['q_unreachable']);

    const report = validateMachine(machineWithUnreachable);
    expect(report.isValid).toBe(true);
    expect(report.warnings.some((w) => w.code === 'WARN_UNREACHABLE_STATES')).toBe(true);
  });

  it('Emits WARN_INITIAL_MARKER_INCOMING when Moore state with ⊥ has incoming transitions', () => {
    const mooreWithIncomingBot: MooreMachine = {
      schemaVersion: '1.0.0',
      id: 'bot-incoming',
      name: 'Bot with Incoming',
      type: 'MOORE',
      states: ['s0', 's1'],
      inputAlphabet: ['0', '1'],
      outputAlphabet: ['0', '1'],
      initialState: 's0',
      stateOutputs: {
        s0: '⊥',
        s1: '1',
      },
      transitions: {
        s0: { '0': 's0', '1': 's1' },
        s1: { '0': 's0', '1': 's1' }, // transitions enter s0 which has output ⊥!
      },
    };

    const report = validateMachine(mooreWithIncomingBot);
    expect(report.warnings.some((w) => w.code === 'WARN_INITIAL_MARKER_INCOMING')).toBe(true);
  });

  // Regression: the partial fixtures (MM-10, MoM-07) were loaded with allowPartial forced to false,
  // so the app rejected them as invalid and they could not be converted.
  it('Every bundled example loads as a valid machine (partial fixtures keep allowPartial)', () => {
    for (const preset of ALL_PRESETS) {
      const report = validateMachine(preset);
      expect(report.errors, `${preset.id}: ${report.errors.map((e) => e.message).join('; ')}`).toEqual([]);
    }
    expect(ALL_PRESETS.find((p) => p.id === 'MM-10')?.allowPartial).toBe(true);
    expect(ALL_PRESETS.find((p) => p.id === 'MoM-07')?.allowPartial).toBe(true);
  });
});
