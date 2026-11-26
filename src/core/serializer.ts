/**
 * JSON Schema Serializer & Transition Table Exporter
 * Implements Zod validation for JSON machine import/export,
 * and generates Markdown and LaTeX transition table representations.
 */

import { z } from 'zod';
import {
  AutomatonMachine,
  MealyMachine,
  MooreMachine,
  ValidationIssue,
} from './types';

// Zod schemas for Mealy and Moore machine validation
const MealyTransitionCellSchema = z.object({
  nextState: z.string().nullable(),
  output: z.string().nullable(),
});

export const MealyMachineSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.literal('MEALY'),
  states: z.array(z.string().min(1)),
  inputAlphabet: z.array(z.string().min(1)),
  outputAlphabet: z.array(z.string().min(1)),
  initialState: z.string().min(1),
  allowPartial: z.boolean().optional(),
  transitions: z.record(z.record(MealyTransitionCellSchema)),
  nodePositions: z.record(z.object({ x: z.number(), y: z.number() })).optional(),
});

export const MooreMachineSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.literal('MOORE'),
  states: z.array(z.string().min(1)),
  inputAlphabet: z.array(z.string().min(1)),
  outputAlphabet: z.array(z.string().min(1)),
  initialState: z.string().min(1),
  allowPartial: z.boolean().optional(),
  stateOutputs: z.record(z.string()),
  transitions: z.record(z.record(z.string().nullable())),
  nodePositions: z.record(z.object({ x: z.number(), y: z.number() })).optional(),
});

export const AutomatonMachineSchema = z.discriminatedUnion('type', [
  MealyMachineSchema,
  MooreMachineSchema,
]);

export function parseAndValidateMachineJson(rawJson: string):
  | { success: true; machine: AutomatonMachine }
  | { success: false; errors: ValidationIssue[] } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON format';
    return {
      success: false,
      errors: [
        {
          code: 'ERR_INVALID_JSON',
          severity: 'ERROR',
          message: `JSON syntax error: ${msg}`,
        },
      ],
    };
  }

  const result = AutomatonMachineSchema.safeParse(parsed);
  if (result.success) {
    return {
      success: true,
      machine: result.data as AutomatonMachine,
    };
  } else {
    const errors: ValidationIssue[] = result.error.errors.map((e) => ({
      code: 'ERR_INVALID_JSON',
      severity: 'ERROR',
      message: `${e.path.join('.')}: ${e.message}`,
      fieldPath: e.path.join('.'),
    }));
    return {
      success: false,
      errors,
    };
  }
}

export function exportMachineToJson(machine: AutomatonMachine): string {
  return JSON.stringify(machine, null, 2);
}

export function exportTransitionTableToMarkdown(machine: AutomatonMachine): string {
  if (machine.type === 'MEALY') {
    const mealy = machine as MealyMachine;
    const headerCols = ['Current State', ...mealy.inputAlphabet.map((a) => `Input "${a}" (δ / λ)`)];
    const headerLine = `| ${headerCols.join(' | ')} |`;
    const separatorLine = `| ${headerCols.map(() => ':---:').join(' | ')} |`;

    const rows = mealy.states.map((q) => {
      const isInit = q === mealy.initialState ? ' **(q0)**' : '';
      const stateCell = `\`${q}\`${isInit}`;
      const transCells = mealy.inputAlphabet.map((a) => {
        const cell = mealy.transitions?.[q]?.[a];
        if (!cell || cell.nextState === null) return '—';
        return `\`${cell.nextState} / ${cell.output ?? '—'}\``;
      });
      return `| ${[stateCell, ...transCells].join(' | ')} |`;
    });

    return [
      `### Transition Table for Mealy Machine: ${mealy.name}`,
      headerLine,
      separatorLine,
      ...rows,
    ].join('\n');
  } else {
    const moore = machine as MooreMachine;
    const headerCols = [
      'Current State',
      'State Output λ(q)',
      ...moore.inputAlphabet.map((a) => `Next State on "${a}"`),
    ];
    const headerLine = `| ${headerCols.join(' | ')} |`;
    const separatorLine = `| ${headerCols.map(() => ':---:').join(' | ')} |`;

    const rows = moore.states.map((q) => {
      const isInit = q === moore.initialState ? ' **(q0)**' : '';
      const stateCell = `\`${q}\`${isInit}`;
      const outputCell = `\`${moore.stateOutputs?.[q] ?? '—'}\``;
      const transCells = moore.inputAlphabet.map((a) => {
        const dest = moore.transitions?.[q]?.[a];
        return dest ? `\`${dest}\`` : '—';
      });
      return `| ${[stateCell, outputCell, ...transCells].join(' | ')} |`;
    });

    return [
      `### Transition Table for Moore Machine: ${moore.name}`,
      headerLine,
      separatorLine,
      ...rows,
    ].join('\n');
  }
}

export function exportTransitionTableToLatex(machine: AutomatonMachine): string {
  if (machine.type === 'MEALY') {
    const mealy = machine as MealyMachine;
    const colCount = 1 + mealy.inputAlphabet.length;
    const colAlign = 'c|' + 'c'.repeat(mealy.inputAlphabet.length);

    const header = [
      'State',
      ...mealy.inputAlphabet.map((a) => `$\\delta(q, ${a}) / \\lambda(q, ${a})$`),
    ].join(' & ') + ' \\\\ \\hline';

    const rows = mealy.states.map((q) => {
      const prefix = q === mealy.initialState ? '$\\rightarrow$ ' : '';
      const cells = [
        `${prefix}${q}`,
        ...mealy.inputAlphabet.map((a) => {
          const c = mealy.transitions?.[q]?.[a];
          if (!c || c.nextState === null) return '—';
          return `${c.nextState} / ${c.output}`;
        }),
      ];
      return cells.join(' & ') + ' \\\\';
    });

    return [
      '\\begin{table}[ht]',
      '\\centering',
      `\\caption{Transition Table for Mealy Machine $${mealy.name}$}`,
      `\\begin{tabular}{|${colAlign}|}`,
      '\\hline',
      header,
      ...rows,
      '\\hline',
      '\\end{tabular}',
      '\\end{table}',
    ].join('\n');
  } else {
    const moore = machine as MooreMachine;
    const colCount = 2 + moore.inputAlphabet.length;
    const colAlign = 'c|c|' + 'c'.repeat(moore.inputAlphabet.length);

    const header = [
      'State',
      '$\\lambda(q)$',
      ...moore.inputAlphabet.map((a) => `$\\delta(q, ${a})$`),
    ].join(' & ') + ' \\\\ \\hline';

    const rows = moore.states.map((q) => {
      const prefix = q === moore.initialState ? '$\\rightarrow$ ' : '';
      const cells = [
        `${prefix}${q}`,
        moore.stateOutputs?.[q] ?? '—',
        ...moore.inputAlphabet.map((a) => {
          const dest = moore.transitions?.[q]?.[a];
          return dest ?? '—';
        }),
      ];
      return cells.join(' & ') + ' \\\\';
    });

    return [
      '\\begin{table}[ht]',
      '\\centering',
      `\\caption{Transition Table for Moore Machine $${moore.name}$}`,
      `\\begin{tabular}{|${colAlign}|}`,
      '\\hline',
      header,
      ...rows,
      '\\hline',
      '\\end{tabular}',
      '\\end{table}',
    ].join('\n');
  }
}
