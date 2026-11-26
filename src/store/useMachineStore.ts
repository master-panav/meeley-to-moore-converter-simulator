/**
 * Centralized Application State Store (Zustand)
 * Manages active machine, conversion results, step debugger, string simulator,
 * equivalence reports, and theme.
 */

import { create } from 'zustand';
import {
  AutomatonMachine,
  MealyMachine,
  MooreMachine,
  ValidationReport,
  ConversionResult,
  SimulationTrace,
  BoundedExhaustiveEquivalenceReport,
  SingleStringEquivalenceComparison,
} from '../core/types';
import { validateMachine } from '../core/validator';
import { convertMealyToMoore } from '../core/mealyToMoore';
import { convertMooreToMealy } from '../core/mooreToMealy';
import { simulateMachine } from '../core/simulator';
import { tokenizeInputString } from '../core/tokenizer';
import { compareOnInputString, runBoundedExhaustiveCheck } from '../core/equivalence';
import { EX_01_MEALY, ALL_PRESETS, getPresetById } from '../core/presets';

export type ViewType =
  | 'dashboard'
  | 'editor'
  | 'mealy-to-moore'
  | 'moore-to-mealy'
  | 'graph'
  | 'tables'
  | 'simulator'
  | 'equivalence'
  | 'docs';

export interface MachineState {
  // Theme & Navigation
  theme: 'light' | 'dark';
  currentView: ViewType;
  toggleTheme: () => void;
  setView: (view: ViewType) => void;

  // Active Automaton Machine
  activeMachine: AutomatonMachine;
  validationReport: ValidationReport;
  loadMachine: (machine: AutomatonMachine) => void;
  loadPreset: (presetId: string) => void;
  updateMachine: (updater: (prev: AutomatonMachine) => AutomatonMachine) => void;

  // Conversion Options & Results
  mealyToMooreReachableOnly: boolean;
  mooreToMealyPruneUnreachable: boolean;
  setMealyToMooreReachableOnly: (reachableOnly: boolean) => void;
  setMooreToMealyPruneUnreachable: (prune: boolean) => void;
  conversionResult: ConversionResult | null;
  runConversion: () => void;

  // Step-by-Step Debugger State
  currentStepIndex: number; // 0 to steps.length - 1
  isPlaying: boolean;
  speedMs: number;
  nextStep: () => void;
  prevStep: () => void;
  resetSteps: () => void;
  goToStep: (index: number) => void;
  togglePlay: () => void;
  setSpeed: (ms: number) => void;

  // String Simulator State
  simInputString: string;
  simTokens: string[];
  simTrace: SimulationTrace | null;
  simConvertedTrace: SimulationTrace | null;
  simCurrentStep: number;
  isSimPlaying: boolean;
  simSpeedMs: number;
  setSimInputString: (str: string) => void;
  runSimulation: () => void;
  stepSimForward: () => void;
  stepSimBack: () => void;
  resetSimulationStep: () => void;
  toggleSimPlay: () => void;
  setSimSpeed: (ms: number) => void;

  // Equivalence Testing State
  lengthBound: number;
  exhaustiveReport: BoundedExhaustiveEquivalenceReport | null;
  batchStringsInput: string;
  batchResults: SingleStringEquivalenceComparison[];
  setLengthBound: (bound: number) => void;
  runExhaustiveCheck: () => void;
  setBatchStringsInput: (input: string) => void;
  runBatchCheck: () => void;
}

// Initial default machine: EX_01_MEALY
const initialMachine = EX_01_MEALY;
const initialValidation = validateMachine(initialMachine);
const initialConversion = convertMealyToMoore(initialMachine, { reachableOnly: true });

export const useMachineStore = create<MachineState>((set, get) => ({
  theme: 'light',
  currentView: 'dashboard',
  toggleTheme: () => {
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { theme: next };
    });
  },
  setView: (view) => set({ currentView: view }),

  activeMachine: initialMachine,
  validationReport: initialValidation,

  loadMachine: (machine) => {
    const valReport = validateMachine(machine);
    let convResult: ConversionResult | null = null;
    if (valReport.isValid) {
      if (machine.type === 'MEALY') {
        convResult = convertMealyToMoore(machine as MealyMachine, {
          reachableOnly: get().mealyToMooreReachableOnly,
        });
      } else {
        convResult = convertMooreToMealy(machine as MooreMachine, {
          pruneUnreachable: get().mooreToMealyPruneUnreachable,
        });
      }
    }
    set({
      activeMachine: machine,
      validationReport: valReport,
      conversionResult: convResult,
      currentStepIndex: 0,
      isPlaying: false,
      simTrace: null,
      simConvertedTrace: null,
      simCurrentStep: 0,
      exhaustiveReport: null,
      batchResults: [],
    });
  },

  loadPreset: (presetId) => {
    const preset = getPresetById(presetId);
    if (preset) {
      get().loadMachine(preset);
    }
  },

  updateMachine: (updater) => {
    const nextMachine = updater(get().activeMachine);
    const valReport = validateMachine(nextMachine);
    let convResult: ConversionResult | null = null;
    if (valReport.isValid) {
      if (nextMachine.type === 'MEALY') {
        convResult = convertMealyToMoore(nextMachine as MealyMachine, {
          reachableOnly: get().mealyToMooreReachableOnly,
        });
      } else {
        convResult = convertMooreToMealy(nextMachine as MooreMachine, {
          pruneUnreachable: get().mooreToMealyPruneUnreachable,
        });
      }
    }
    set({
      activeMachine: nextMachine,
      validationReport: valReport,
      conversionResult: convResult,
      currentStepIndex: 0,
      isPlaying: false,
      // Results computed for the previous definition are no longer valid.
      exhaustiveReport: null,
      batchResults: [],
    });
  },

  mealyToMooreReachableOnly: true,
  mooreToMealyPruneUnreachable: false,

  setMealyToMooreReachableOnly: (reachableOnly) => {
    set({ mealyToMooreReachableOnly: reachableOnly });
    const { activeMachine } = get();
    if (activeMachine.type === 'MEALY') {
      const convResult = convertMealyToMoore(activeMachine as MealyMachine, {
        reachableOnly,
      });
      set({ conversionResult: convResult, currentStepIndex: 0, exhaustiveReport: null, batchResults: [] });
    }
  },

  setMooreToMealyPruneUnreachable: (prune) => {
    set({ mooreToMealyPruneUnreachable: prune });
    const { activeMachine } = get();
    if (activeMachine.type === 'MOORE') {
      const convResult = convertMooreToMealy(activeMachine as MooreMachine, {
        pruneUnreachable: prune,
      });
      set({ conversionResult: convResult, currentStepIndex: 0, exhaustiveReport: null, batchResults: [] });
    }
  },

  conversionResult: initialConversion,
  runConversion: () => {
    const { activeMachine, mealyToMooreReachableOnly, mooreToMealyPruneUnreachable } = get();
    const valReport = validateMachine(activeMachine);
    set({ validationReport: valReport });
    if (!valReport.isValid) return;

    if (activeMachine.type === 'MEALY') {
      const conv = convertMealyToMoore(activeMachine as MealyMachine, {
        reachableOnly: mealyToMooreReachableOnly,
      });
      set({ conversionResult: conv, currentStepIndex: 0 });
    } else {
      const conv = convertMooreToMealy(activeMachine as MooreMachine, {
        pruneUnreachable: mooreToMealyPruneUnreachable,
      });
      set({ conversionResult: conv, currentStepIndex: 0 });
    }
  },

  // Step-by-Step Debugger
  currentStepIndex: 0,
  isPlaying: false,
  speedMs: 800,

  nextStep: () => {
    const { conversionResult, currentStepIndex } = get();
    if (!conversionResult) return;
    if (currentStepIndex < conversionResult.steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },

  resetSteps: () => set({ currentStepIndex: 0, isPlaying: false }),
  goToStep: (index) => set({ currentStepIndex: index }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setSpeed: (ms) => set({ speedMs: ms }),

  // String Simulator
  simInputString: '0 0 1 1 0',
  simTokens: ['0', '0', '1', '1', '0'],
  simTrace: null,
  simConvertedTrace: null,
  simCurrentStep: 0,
  isSimPlaying: false,
  simSpeedMs: 700,

  setSimInputString: (str) => {
    const { activeMachine } = get();
    const tokenResult = tokenizeInputString(str, activeMachine.inputAlphabet);
    set({
      simInputString: str,
      simTokens: tokenResult.tokens,
    });
  },

  runSimulation: () => {
    const { activeMachine, conversionResult, simTokens } = get();
    const origTrace = simulateMachine(activeMachine, simTokens);
    let convertedTrace: SimulationTrace | null = null;
    if (conversionResult) {
      convertedTrace = simulateMachine(conversionResult.convertedMachine, simTokens);
    }
    set({
      simTrace: origTrace,
      simConvertedTrace: convertedTrace,
      // Start at t = 0 so the initial states (and Moore's pre-input output) are shown first.
      simCurrentStep: 0,
      isSimPlaying: false,
    });
  },

  stepSimForward: () => {
    const { simTrace, simCurrentStep } = get();
    if (!simTrace) return;
    if (simCurrentStep < simTrace.steps.length) {
      set({ simCurrentStep: simCurrentStep + 1 });
    } else {
      set({ isSimPlaying: false });
    }
  },

  stepSimBack: () => {
    const { simCurrentStep } = get();
    if (simCurrentStep > 0) {
      set({ simCurrentStep: simCurrentStep - 1 });
    }
  },

  resetSimulationStep: () => set({ simCurrentStep: 0, isSimPlaying: false }),
  toggleSimPlay: () => set((state) => ({ isSimPlaying: !state.isSimPlaying })),
  setSimSpeed: (ms) => set({ simSpeedMs: ms }),

  // Equivalence Testing
  lengthBound: 4,
  exhaustiveReport: null,
  batchStringsInput: '00110\n0101\n000\n111\nε',
  batchResults: [],

  setLengthBound: (bound) => set({ lengthBound: bound }),

  runExhaustiveCheck: () => {
    const { activeMachine, conversionResult, lengthBound } = get();
    if (!conversionResult) return;
    let mealy: MealyMachine;
    let moore: MooreMachine;

    if (activeMachine.type === 'MEALY') {
      mealy = activeMachine as MealyMachine;
      moore = conversionResult.convertedMachine as MooreMachine;
    } else {
      moore = activeMachine as MooreMachine;
      mealy = conversionResult.convertedMachine as MealyMachine;
    }

    const report = runBoundedExhaustiveCheck(mealy, moore, lengthBound, 2048);
    set({ exhaustiveReport: report });
  },

  setBatchStringsInput: (input) => set({ batchStringsInput: input }),

  runBatchCheck: () => {
    const { activeMachine, conversionResult, batchStringsInput } = get();
    if (!conversionResult) return;
    let mealy: MealyMachine;
    let moore: MooreMachine;

    if (activeMachine.type === 'MEALY') {
      mealy = activeMachine as MealyMachine;
      moore = conversionResult.convertedMachine as MooreMachine;
    } else {
      moore = activeMachine as MooreMachine;
      mealy = conversionResult.convertedMachine as MealyMachine;
    }

    const lines = batchStringsInput.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    const results: SingleStringEquivalenceComparison[] = [];

    for (const line of lines) {
      const tok = tokenizeInputString(line, mealy.inputAlphabet);
      // The tokenizer drops unknown symbols; keep them so the comparison reports the line as
      // invalid instead of silently testing a shorter string.
      const tokens = tok.valid ? tok.tokens : [...tok.tokens, ...tok.unknownTokens];
      const result = compareOnInputString(mealy, moore, tokens);
      results.push(tok.valid ? result : { ...result, inputDisplay: line });
    }

    set({ batchResults: results });
  },
}));
