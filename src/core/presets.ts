/**
 * Built-in Machine Presets
 * Loads all 21 verified fixtures:
 * - EX-01..EX-04: Manually verified comprehensive walkthrough examples
 * - MM-01..MM-10: Verified Mealy-to-Moore fixtures
 * - MoM-01..MoM-07: Verified Moore-to-Mealy fixtures
 */

import { AutomatonMachine, MealyMachine, MooreMachine } from './types';
import rawFixtures from '../fixtures/test_vectors_verified.json';

// Manually verified walkthrough examples EX-01 to EX-04
export const EX_01_MEALY: MealyMachine = {
  schemaVersion: '1.0.0',
  id: 'EX-01',
  name: 'EX-01: Multi-State Splitting with Initial Incoming Edges',
  description:
    'Mealy machine with state splitting and incoming transitions back to initial state q0 (Q = {q0, q1, q2}, Sigma = {0, 1}, Gamma = {a, b}). Generates 6 Moore states including dedicated (q0,⊥) and returning copies (q0,a) and (q0,b).',
  type: 'MEALY',
  states: ['q0', 'q1', 'q2'],
  inputAlphabet: ['0', '1'],
  outputAlphabet: ['a', 'b'],
  initialState: 'q0',
  allowPartial: false,
  transitions: {
    q0: {
      '0': { nextState: 'q1', output: 'a' },
      '1': { nextState: 'q2', output: 'b' },
    },
    q1: {
      '0': { nextState: 'q1', output: 'b' },
      '1': { nextState: 'q0', output: 'a' },
    },
    q2: {
      '0': { nextState: 'q1', output: 'a' },
      '1': { nextState: 'q0', output: 'b' },
    },
  },
};

export const EX_02_MOORE: MooreMachine = {
  schemaVersion: '1.0.0',
  id: 'EX-02',
  name: 'EX-02: Sequence "01" Detector Transducer',
  description:
    'Moore machine detecting sequence "01" with state outputs lambda(s0)=0, lambda(s1)=0, lambda(s2)=1. Converts to 3-state Mealy machine preserving preInputInitialOutput = 0.',
  type: 'MOORE',
  states: ['s0', 's1', 's2'],
  inputAlphabet: ['0', '1'],
  outputAlphabet: ['0', '1'],
  initialState: 's0',
  allowPartial: false,
  stateOutputs: {
    s0: '0',
    s1: '0',
    s2: '1',
  },
  transitions: {
    s0: {
      '0': 's1',
      '1': 's0',
    },
    s1: {
      '0': 's1',
      '1': 's2',
    },
    s2: {
      '0': 's1',
      '1': 's0',
    },
  },
};

export const EX_03_MEALY: MealyMachine = {
  schemaVersion: '1.0.0',
  id: 'EX-03',
  name: "EX-03: Two's Complement / Rising Edge Mealy Transducer",
  description:
    "Two-state Mealy machine computing bitwise transitions with state splitting: A splits into (A,⊥) and (A,0); B splits into (B,0) and (B,1).",
  type: 'MEALY',
  states: ['A', 'B'],
  inputAlphabet: ['0', '1'],
  outputAlphabet: ['0', '1'],
  initialState: 'A',
  allowPartial: false,
  transitions: {
    A: {
      '0': { nextState: 'A', output: '0' },
      '1': { nextState: 'B', output: '1' },
    },
    B: {
      '0': { nextState: 'B', output: '1' },
      '1': { nextState: 'B', output: '0' },
    },
  },
};

export const EX_04_MOORE: MooreMachine = {
  schemaVersion: '1.0.0',
  id: 'EX-04',
  name: 'EX-04: Modulo-3 Counter Transducer',
  description:
    'Modulo-3 counter with multi-character remainder outputs (rem0, rem1, rem2). Converted to Mealy machine preserving preInputInitialOutput = "rem0".',
  type: 'MOORE',
  states: ['R0', 'R1', 'R2'],
  inputAlphabet: ['0', '1'],
  outputAlphabet: ['rem0', 'rem1', 'rem2'],
  initialState: 'R0',
  allowPartial: false,
  stateOutputs: {
    R0: 'rem0',
    R1: 'rem1',
    R2: 'rem2',
  },
  transitions: {
    R0: {
      '0': 'R0',
      '1': 'R1',
    },
    R1: {
      '0': 'R2',
      '1': 'R0',
    },
    R2: {
      '0': 'R1',
      '1': 'R2',
    },
  },
};

// Transform MM-01..MM-10 fixtures into MealyMachine objects
export function transformFixtureMealy(raw: any): MealyMachine {
  const orig = raw.originalMealy;
  const transitions: Record<string, Record<string, { nextState: string | null; output: string | null }>> = {};

  for (const q of orig.Q) {
    transitions[q] = {};
    for (const a of orig.Sigma) {
      const nextState = orig.delta?.[q]?.[a] ?? null;
      const output = orig.lam?.[q]?.[a] ?? null;
      transitions[q][a] = { nextState, output };
    }
  }

  return {
    schemaVersion: '1.0.0',
    id: raw.id,
    name: `${raw.id}: ${raw.title}`,
    description: raw.description,
    type: 'MEALY',
    states: orig.Q,
    inputAlphabet: orig.Sigma,
    outputAlphabet: orig.Gamma,
    initialState: orig.q0,
    // Respect the fixture's flag: MM-10 is a partial machine with undefined transitions.
    allowPartial: orig.allowPartial === true,
    transitions,
  };
}

// Transform MoM-01..MoM-07 fixtures into MooreMachine objects
export function transformFixtureMoore(raw: any): MooreMachine {
  const orig = raw.originalMoore;
  const transitions: Record<string, Record<string, string | null>> = {};

  for (const q of orig.Q) {
    transitions[q] = {};
    for (const a of orig.Sigma) {
      transitions[q][a] = orig.delta?.[q]?.[a] ?? null;
    }
  }

  return {
    schemaVersion: '1.0.0',
    id: raw.id,
    name: `${raw.id}: ${raw.title}`,
    description: raw.description,
    type: 'MOORE',
    states: orig.Q,
    inputAlphabet: orig.Sigma,
    outputAlphabet: orig.Gamma,
    initialState: orig.q0,
    // Respect the fixture's flag: MoM-07 is a partial machine with undefined transitions.
    allowPartial: orig.allowPartial === true,
    stateOutputs: orig.lam,
    transitions,
  };
}

export const MM_PRESETS: MealyMachine[] = (rawFixtures.mealyToMoore || []).map(transformFixtureMealy);
export const MOM_PRESETS: MooreMachine[] = (rawFixtures.mooreToMealy || []).map(transformFixtureMoore);

export const ALL_PRESETS: AutomatonMachine[] = [
  EX_01_MEALY,
  EX_02_MOORE,
  EX_03_MEALY,
  EX_04_MOORE,
  ...MM_PRESETS,
  ...MOM_PRESETS,
];

export function getPresetById(id: string): AutomatonMachine | undefined {
  return ALL_PRESETS.find((p) => p.id === id);
}
