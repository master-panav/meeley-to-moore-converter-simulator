/**
 * CSET302 Automata Theory & Computability — Topic 14: Mealy <-> Moore Conversion
 * Domain Type Definitions and Interfaces
 */

export type MachineType = 'MEALY' | 'MOORE';

/**
 * Dedicated pre-input no-output marker for Moore initial states created
 * during Mealy-to-Moore conversion.
 */
export const NO_OUTPUT_MARKER = '⊥' as const;

export interface MealyTransitionCell {
  nextState: string | null; // null when undefined in a partial deterministic machine
  output: string | null;    // null when undefined in a partial deterministic machine
}

export interface MealyMachine {
  schemaVersion: '1.0.0';
  id: string;
  name: string;
  description?: string;
  type: 'MEALY';
  states: string[];                                      // Ordered finite set Q
  inputAlphabet: string[];                               // Ordered finite set Σ
  outputAlphabet: string[];                              // Ordered finite set Γ (never contains ⊥)
  initialState: string;                                  // q0 ∈ Q
  allowPartial?: boolean;                                // Default false (Total DFA transducer)
  transitions: Record<string, Record<string, MealyTransitionCell>>; // q -> a -> { nextState, output }
  nodePositions?: Record<string, { x: number; y: number }>;
}

export interface MooreMachine {
  schemaVersion: '1.0.0';
  id: string;
  name: string;
  description?: string;
  type: 'MOORE';
  states: string[];                                      // Ordered finite set Q
  inputAlphabet: string[];                               // Ordered finite set Σ
  outputAlphabet: string[];                              // Ordered finite set Γ
  initialState: string;                                  // q0 ∈ Q
  allowPartial?: boolean;                                // Default false
  stateOutputs: Record<string, string>;                  // q -> o ∈ Γ ∪ { '⊥' }
  transitions: Record<string, Record<string, string | null>>; // q -> a -> nextState | null
  nodePositions?: Record<string, { x: number; y: number }>;
}

export type AutomatonMachine = MealyMachine | MooreMachine;

export type ValidationIssueSeverity = 'ERROR' | 'WARNING';

export type ValidationErrorCode =
  | 'ERR_EMPTY_STATES'
  | 'ERR_EMPTY_SIGMA'
  | 'ERR_EMPTY_GAMMA'
  | 'ERR_DUPLICATE_STATE'
  | 'ERR_DUPLICATE_SYMBOL'
  | 'ERR_INVALID_INITIAL_STATE'
  | 'ERR_UNKNOWN_STATE_REF'
  | 'ERR_UNKNOWN_SYMBOL_REF'
  | 'ERR_NONDETERMINISTIC_TRANSITION'
  | 'ERR_MISSING_TRANSITION'
  | 'ERR_MISSING_STATE_OUTPUT'
  | 'ERR_INVALID_JSON'
  | 'WARN_UNREACHABLE_STATES'
  | 'WARN_PARTIAL_MACHINE'
  | 'WARN_INITIAL_MARKER_INCOMING';

export interface ValidationIssue {
  code: ValidationErrorCode;
  severity: ValidationIssueSeverity;
  message: string;
  stateId?: string;
  inputSymbol?: string;
  fieldPath?: string;
}

export interface ValidationReport {
  isValid: boolean;
  reachableStates: string[];
  unreachableStates: string[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export type ConversionStepType =
  | 'REACHABILITY_ANALYSIS'
  | 'INCOMING_ANALYSIS'
  | 'CREATE_INITIAL_STATE'
  | 'SPLIT_STATE_CREATED'
  | 'WIRE_TRANSITION'
  | 'CAPTURE_INITIAL_OUTPUT'
  | 'PROJECT_TRANSITION_OUTPUT'
  | 'CONVERSION_COMPLETE';

export interface ConversionStep {
  stepNumber: number;
  type: ConversionStepType;
  title: string;
  explanation: string;
  highlightOriginalStates: string[];
  highlightOriginalEdges: Array<{ from: string; input: string; to: string }>;
  highlightConvertedStates: string[];
  highlightConvertedEdges: Array<{ from: string; input: string; to: string }>;
}

export interface GeneratedMooreStateInfo {
  mooreStateId: string;        // e.g. "(q0,⊥)" or "(q1,a)"
  aliasId: string;             // e.g. "M0", "M1"
  originalState: string;       // e.g. "q0", "q1"
  outputSymbol: string;        // e.g. "⊥", "a"
  isDedicatedInitial: boolean; // true iff mooreStateId === `(${q0},⊥)`
}

export interface MealyToMooreResult {
  direction: 'MEALY_TO_MOORE';
  originalMachine: MealyMachine;
  convertedMachine: MooreMachine;
  reachableOnly: boolean;
  incomingOutputsByState: Record<string, string[]>;
  stateCorrespondence: GeneratedMooreStateInfo[];
  prunedUnreachableMealyStates: string[];
  steps: ConversionStep[];
}

export interface MooreToMealyProjectionRow {
  sourceState: string;
  inputSymbol: string;
  destinationState: string;
  destinationStateOutput: string;
}

export interface MooreToMealyResult {
  direction: 'MOORE_TO_MEALY';
  originalMachine: MooreMachine;
  convertedMachine: MealyMachine;
  pruneUnreachable: boolean;
  preInputInitialOutput: string; // λ_Moore(q0) preserved explicitly
  projectionRows: MooreToMealyProjectionRow[];
  prunedUnreachableMooreStates: string[];
  steps: ConversionStep[];
}

export type ConversionResult = MealyToMooreResult | MooreToMealyResult;

export interface SimulationStepRecord {
  stepIndex: number;           // 1..k
  inputSymbol: string;
  fromState: string;
  toState: string | null;
  emittedOutput: string | null;
  accumulatedOutputs: string[];
}

export interface SimulationTrace {
  machineType: MachineType;
  inputTokens: string[];
  status: 'COMPLETE' | 'PARTIAL_HALT' | 'INVALID_INPUT_SYMBOL';
  haltReason?: string;
  initialState: string;
  /**
   * For Moore machines: λ(q0) emitted at t=0 before reading any input token.
   * For Mealy machines: null (Mealy emits no symbol at t=0).
   */
  preInputInitialOutput: string | null;
  stateSequence: string[];               // [q0, q1, ..., qk]
  rawOutputs: string[];                  // Mealy: length k; Moore: length k+1 ([λ(q0), λ(q1), ..., λ(qk)])
  normalizedTransitionOutputs: string[]; // Length k for both Mealy and Moore ([λ(q1), ..., λ(qk)])
  steps: SimulationStepRecord[];
  finalState: string;
}

export interface SingleStringEquivalenceComparison {
  inputTokens: string[];
  inputDisplay: string;                  // "ε" when empty, else space/comma-joined tokens
  isEquivalent: boolean;
  mealyStatus: SimulationTrace['status'];
  mooreStatus: SimulationTrace['status'];
  mealyOutputs: string[];                // Length k
  mooreRawOutputs: string[];             // Length k+1 ([λ(q0), λ(q1), ..., λ(qk)])
  mooreInitialOutput: string;            // λ(q0) (e.g. "⊥" or original Moore initial output)
  moorePostInitialOutputs: string[];     // Length k ([λ(q1), ..., λ(qk)])
  firstMismatchStepIndex: number | null; // 0-based index in normalized outputs if mismatch
  explanation: string;
}

export interface BoundedExhaustiveEquivalenceReport {
  maxLengthBound: number;
  totalStringsTested: number;
  passedCount: number;
  failedCount: number;
  allEquivalent: boolean;
  cappedBySafetyLimit: boolean;
  moorePreInputInitialOutput: string;
  results: SingleStringEquivalenceComparison[];
  firstFailure: SingleStringEquivalenceComparison | null;
}
