/**
 * Formal Automaton Machine Validator
 * Enforces all 9 validation rules and produces structured ValidationReport.
 */

import {
  AutomatonMachine,
  MealyMachine,
  MooreMachine,
  ValidationIssue,
  ValidationReport,
  NO_OUTPUT_MARKER,
} from './types';

/**
 * Computes the set of states reachable via directed transitions from initialState.
 */
export function findReachableStates(machine: AutomatonMachine): {
  reachable: string[];
  unreachable: string[];
} {
  if (
    !machine.initialState ||
    !machine.states ||
    !machine.states.includes(machine.initialState)
  ) {
    return {
      reachable: [],
      unreachable: [...(machine.states || [])],
    };
  }

  const reachableSet = new Set<string>();
  const queue: string[] = [machine.initialState];
  reachableSet.add(machine.initialState);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const stateTransitions = machine.transitions?.[current];
    if (!stateTransitions) continue;

    for (const a of machine.inputAlphabet || []) {
      if (machine.type === 'MEALY') {
        const cell = (machine as MealyMachine).transitions?.[current]?.[a];
        if (cell && cell.nextState && !reachableSet.has(cell.nextState)) {
          if (machine.states.includes(cell.nextState)) {
            reachableSet.add(cell.nextState);
            queue.push(cell.nextState);
          }
        }
      } else {
        const nextState = (machine as MooreMachine).transitions?.[current]?.[a];
        if (nextState && !reachableSet.has(nextState)) {
          if (machine.states.includes(nextState)) {
            reachableSet.add(nextState);
            queue.push(nextState);
          }
        }
      }
    }
  }

  const reachable = machine.states.filter((s) => reachableSet.has(s));
  const unreachable = machine.states.filter((s) => !reachableSet.has(s));

  return { reachable, unreachable };
}

/**
 * Validates a Mealy or Moore machine definition against formal automata criteria.
 */
export function validateMachine(machine: AutomatonMachine): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  // 1. Empty sets
  if (!machine.states || machine.states.length === 0) {
    errors.push({
      code: 'ERR_EMPTY_STATES',
      severity: 'ERROR',
      message: 'State set Q cannot be empty. Please define at least one state.',
      fieldPath: 'states',
    });
  }

  if (!machine.inputAlphabet || machine.inputAlphabet.length === 0) {
    errors.push({
      code: 'ERR_EMPTY_SIGMA',
      severity: 'ERROR',
      message: 'Input alphabet Σ cannot be empty. Please define at least one input symbol.',
      fieldPath: 'inputAlphabet',
    });
  }

  if (!machine.outputAlphabet || machine.outputAlphabet.length === 0) {
    errors.push({
      code: 'ERR_EMPTY_GAMMA',
      severity: 'ERROR',
      message: 'Output alphabet Γ cannot be empty. Please define at least one output symbol.',
      fieldPath: 'outputAlphabet',
    });
  }

  // 2. Duplicate detection
  const stateCount = new Map<string, number>();
  for (const s of machine.states || []) {
    stateCount.set(s, (stateCount.get(s) || 0) + 1);
  }
  for (const [s, count] of stateCount.entries()) {
    if (count > 1) {
      errors.push({
        code: 'ERR_DUPLICATE_STATE',
        severity: 'ERROR',
        message: `Duplicate state identifier "${s}" found in state set Q. State identifiers must be unique.`,
        stateId: s,
        fieldPath: 'states',
      });
    }
  }

  const sigmaCount = new Map<string, number>();
  for (const sym of machine.inputAlphabet || []) {
    sigmaCount.set(sym, (sigmaCount.get(sym) || 0) + 1);
  }
  for (const [sym, count] of sigmaCount.entries()) {
    if (count > 1) {
      errors.push({
        code: 'ERR_DUPLICATE_SYMBOL',
        severity: 'ERROR',
        message: `Duplicate input symbol "${sym}" found in input alphabet Σ.`,
        inputSymbol: sym,
        fieldPath: 'inputAlphabet',
      });
    }
  }

  const gammaCount = new Map<string, number>();
  for (const sym of machine.outputAlphabet || []) {
    gammaCount.set(sym, (gammaCount.get(sym) || 0) + 1);
  }
  for (const [sym, count] of gammaCount.entries()) {
    if (count > 1) {
      errors.push({
        code: 'ERR_DUPLICATE_SYMBOL',
        severity: 'ERROR',
        message: `Duplicate output symbol "${sym}" found in output alphabet Γ.`,
        fieldPath: 'outputAlphabet',
      });
    }
  }

  // 3. Initial state validation
  const stateSet = new Set(machine.states || []);
  const sigmaSet = new Set(machine.inputAlphabet || []);
  const gammaSet = new Set(machine.outputAlphabet || []);

  if (!machine.initialState || !stateSet.has(machine.initialState)) {
    errors.push({
      code: 'ERR_INVALID_INITIAL_STATE',
      severity: 'ERROR',
      message: `Initial state "${machine.initialState || ''}" is not a valid member of state set Q.`,
      stateId: machine.initialState,
      fieldPath: 'initialState',
    });
  }

  // 4. Moore state outputs
  if (machine.type === 'MOORE') {
    const moore = machine as MooreMachine;
    const incomingToState = new Map<string, number>();

    // Count incoming transitions
    for (const q of machine.states || []) {
      for (const a of machine.inputAlphabet || []) {
        const dest = moore.transitions?.[q]?.[a];
        if (dest) {
          incomingToState.set(dest, (incomingToState.get(dest) || 0) + 1);
        }
      }
    }

    for (const q of machine.states || []) {
      const out = moore.stateOutputs?.[q];
      if (out === undefined || out === null || out === '') {
        errors.push({
          code: 'ERR_MISSING_STATE_OUTPUT',
          severity: 'ERROR',
          message: `Moore state "${q}" is missing an assigned output symbol λ(${q}).`,
          stateId: q,
          fieldPath: `stateOutputs.${q}`,
        });
      } else if (!gammaSet.has(out) && out !== NO_OUTPUT_MARKER) {
        errors.push({
          code: 'ERR_UNKNOWN_SYMBOL_REF',
          severity: 'ERROR',
          message: `State output "${out}" assigned to state "${q}" is not in output alphabet Γ.`,
          stateId: q,
          fieldPath: `stateOutputs.${q}`,
        });
      } else if (out === NO_OUTPUT_MARKER) {
        const incomingCount = incomingToState.get(q) || 0;
        if (incomingCount > 0) {
          warnings.push({
            code: 'WARN_INITIAL_MARKER_INCOMING',
            severity: 'WARNING',
            message: `State "${q}" carries pre-input marker "${NO_OUTPUT_MARKER}" but has ${incomingCount} incoming transition(s). In standard Moore machines, "⊥" is strictly reserved for the dedicated pre-input initial state with in-degree 0.`,
            stateId: q,
            fieldPath: `stateOutputs.${q}`,
          });
        }
      }
    }
  }

  // 5. Transitions validation
  let hasPartial = false;

  for (const q of machine.states || []) {
    for (const a of machine.inputAlphabet || []) {
      if (machine.type === 'MEALY') {
        const mealy = machine as MealyMachine;
        const cell = mealy.transitions?.[q]?.[a];
        const nextState = cell?.nextState;
        const output = cell?.output;

        if (!cell || nextState === null || nextState === undefined || nextState === '') {
          if (!mealy.allowPartial) {
            errors.push({
              code: 'ERR_MISSING_TRANSITION',
              severity: 'ERROR',
              message: `Missing transition for state "${q}" on input symbol "${a}". Complete deterministic machine requires all transitions.`,
              stateId: q,
              inputSymbol: a,
              fieldPath: `transitions.${q}.${a}`,
            });
          } else {
            hasPartial = true;
          }
        } else {
          if (!stateSet.has(nextState)) {
            errors.push({
              code: 'ERR_UNKNOWN_STATE_REF',
              severity: 'ERROR',
              message: `Unknown destination state "${nextState}" in transition δ(${q}, ${a}).`,
              stateId: q,
              inputSymbol: a,
              fieldPath: `transitions.${q}.${a}.nextState`,
            });
          }

          if (output === null || output === undefined || output === '') {
            if (!mealy.allowPartial) {
              errors.push({
                code: 'ERR_MISSING_TRANSITION',
                severity: 'ERROR',
                message: `Missing output symbol for transition (${q}, ${a}) -> ${nextState}.`,
                stateId: q,
                inputSymbol: a,
                fieldPath: `transitions.${q}.${a}.output`,
              });
            } else {
              hasPartial = true;
            }
          } else if (!gammaSet.has(output)) {
            errors.push({
              code: 'ERR_UNKNOWN_SYMBOL_REF',
              severity: 'ERROR',
              message: `Unknown output symbol "${output}" emitted on transition (${q}, ${a}) -> ${nextState}. Not in output alphabet Γ.`,
              stateId: q,
              inputSymbol: a,
              fieldPath: `transitions.${q}.${a}.output`,
            });
          }
        }
      } else {
        const moore = machine as MooreMachine;
        const nextState = moore.transitions?.[q]?.[a];

        if (nextState === null || nextState === undefined || nextState === '') {
          if (!moore.allowPartial) {
            errors.push({
              code: 'ERR_MISSING_TRANSITION',
              severity: 'ERROR',
              message: `Missing transition for Moore state "${q}" on input symbol "${a}".`,
              stateId: q,
              inputSymbol: a,
              fieldPath: `transitions.${q}.${a}`,
            });
          } else {
            hasPartial = true;
          }
        } else if (!stateSet.has(nextState)) {
          errors.push({
            code: 'ERR_UNKNOWN_STATE_REF',
            severity: 'ERROR',
            message: `Unknown destination state "${nextState}" in transition δ(${q}, ${a}).`,
            stateId: q,
            inputSymbol: a,
            fieldPath: `transitions.${q}.${a}`,
          });
        }
      }
    }
  }

  // 6. Partial machine warning
  if (machine.allowPartial && hasPartial) {
    warnings.push({
      code: 'WARN_PARTIAL_MACHINE',
      severity: 'WARNING',
      message: 'Partial deterministic machine enabled: one or more transitions are undefined. Simulations reaching undefined transitions will halt early.',
      fieldPath: 'allowPartial',
    });
  }

  // 7. Reachability analysis
  const { reachable, unreachable } = findReachableStates(machine);
  if (unreachable.length > 0 && errors.length === 0) {
    warnings.push({
      code: 'WARN_UNREACHABLE_STATES',
      severity: 'WARNING',
      message: `The following ${unreachable.length} state(s) cannot be reached from initial state "${machine.initialState}": ${unreachable.join(', ')}.`,
      fieldPath: 'states',
    });
  }

  return {
    isValid: errors.length === 0,
    reachableStates: reachable,
    unreachableStates: unreachable,
    errors,
    warnings,
  };
}
