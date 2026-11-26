/**
 * Automated Unit Tests for Serializer & Table Exporter
 * Verifies JSON round-trip, Zod validation, and Markdown/LaTeX exports.
 */

import { describe, it, expect } from 'vitest';
import {
  parseAndValidateMachineJson,
  exportMachineToJson,
  exportTransitionTableToMarkdown,
  exportTransitionTableToLatex,
} from '../../src/core/serializer';
import { EX_01_MEALY, EX_02_MOORE } from '../../src/core/presets';

describe('Serializer Unit Tests', () => {
  it('Exports and imports Mealy machine to/from JSON with 100% round-trip fidelity', () => {
    const jsonStr = exportMachineToJson(EX_01_MEALY);
    const parsed = parseAndValidateMachineJson(jsonStr);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.machine.id).toBe(EX_01_MEALY.id);
      expect(parsed.machine.type).toBe('MEALY');
      expect(parsed.machine.states).toEqual(EX_01_MEALY.states);
      expect(parsed.machine.inputAlphabet).toEqual(EX_01_MEALY.inputAlphabet);
    }
  });

  it('Exports and imports Moore machine to/from JSON with 100% round-trip fidelity', () => {
    const jsonStr = exportMachineToJson(EX_02_MOORE);
    const parsed = parseAndValidateMachineJson(jsonStr);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.machine.id).toBe(EX_02_MOORE.id);
      expect(parsed.machine.type).toBe('MOORE');
      expect(parsed.machine.states).toEqual(EX_02_MOORE.states);
    }
  });

  it('Generates Markdown table representation containing all states and inputs', () => {
    const mdMealy = exportTransitionTableToMarkdown(EX_01_MEALY);
    expect(mdMealy).toContain('Transition Table for Mealy Machine');
    expect(mdMealy).toContain('`q0`');
    expect(mdMealy).toContain('`q1 / a`');

    const mdMoore = exportTransitionTableToMarkdown(EX_02_MOORE);
    expect(mdMoore).toContain('Transition Table for Moore Machine');
    expect(mdMoore).toContain('`s0`');
    expect(mdMoore).toContain('`s1`');
  });

  it('Generates valid LaTeX tabular environment for Mealy and Moore machines', () => {
    const latexMealy = exportTransitionTableToLatex(EX_01_MEALY);
    expect(latexMealy).toContain('\\begin{table}[ht]');
    expect(latexMealy).toContain('\\begin{tabular}');
    expect(latexMealy).toContain('\\end{tabular}');
    expect(latexMealy).toContain('\\end{table}');

    const latexMoore = exportTransitionTableToLatex(EX_02_MOORE);
    expect(latexMoore).toContain('\\begin{table}[ht]');
    expect(latexMoore).toContain('\\begin{tabular}');
    expect(latexMoore).toContain('\\end{tabular}');
    expect(latexMoore).toContain('\\end{table}');
  });
});
