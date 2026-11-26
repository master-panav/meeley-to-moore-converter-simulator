/**
 * Tokenizer & Symbol Parser
 * Supports single-character and multi-character atomic symbols (e.g., "q0", "IDLE", "req", "ack")
 */

/**
 * Parses a delimited string of symbols into an array of trimmed, non-empty tokens.
 * Delimiters can be commas, semicolons, or whitespace.
 */
export function parseSymbolList(rawInput: string): string[] {
  if (!rawInput || typeof rawInput !== 'string') return [];
  return rawInput
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export interface TokenizeResult {
  valid: boolean;
  tokens: string[];
  unknownTokens: string[];
}

/**
 * Tokenizes a raw test string into an array of input alphabet tokens.
 * Handles:
 * - Empty string or epsilon markers ("", "ε", "epsilon") -> []
 * - Explicitly delimited strings (separated by whitespace or commas)
 * - Single-character alphabets (splits directly character by character)
 * - Greedy longest-prefix matching for multi-character alphabets
 */
export function tokenizeInputString(
  rawInput: string | string[],
  inputAlphabet: string[]
): TokenizeResult {
  if (Array.isArray(rawInput)) {
    const alphabetSet = new Set(inputAlphabet);
    const tokens: string[] = [];
    const unknownTokens: string[] = [];
    for (const t of rawInput) {
      if (alphabetSet.has(t)) tokens.push(t);
      else unknownTokens.push(t);
    }
    return {
      valid: unknownTokens.length === 0,
      tokens,
      unknownTokens,
    };
  }

  if (typeof rawInput !== 'string') {
    return { valid: true, tokens: [], unknownTokens: [] };
  }

  const trimmed = rawInput.trim();

  // Epsilon (empty input) handling
  if (trimmed === '' || trimmed === 'ε' || trimmed.toLowerCase() === 'epsilon') {
    return { valid: true, tokens: [], unknownTokens: [] };
  }

  // If input contains spaces or commas, split strictly on whitespace/commas
  if (/[\s,]+/.test(trimmed)) {
    const rawTokens = trimmed.split(/[\s,]+/).filter((t) => t.length > 0);
    const alphabetSet = new Set(inputAlphabet);
    const tokens: string[] = [];
    const unknownTokens: string[] = [];

    for (const token of rawTokens) {
      if (alphabetSet.has(token)) {
        tokens.push(token);
      } else {
        unknownTokens.push(token);
      }
    }

    return {
      valid: unknownTokens.length === 0,
      tokens,
      unknownTokens,
    };
  }

  // Check if all alphabet symbols have length 1
  const allSingleChar = inputAlphabet.every((sym) => sym.length === 1);
  const alphabetSet = new Set(inputAlphabet);

  if (allSingleChar) {
    const tokens: string[] = [];
    const unknownTokens: string[] = [];

    for (const char of trimmed) {
      if (alphabetSet.has(char)) {
        tokens.push(char);
      } else {
        unknownTokens.push(char);
      }
    }

    return {
      valid: unknownTokens.length === 0,
      tokens,
      unknownTokens,
    };
  }

  // Greedy longest prefix matching for multi-character alphabets
  // Sort alphabet descending by length
  const sortedSymbols = [...inputAlphabet].sort((a, b) => b.length - a.length);
  const tokens: string[] = [];
  const unknownTokens: string[] = [];
  let remaining = trimmed;

  while (remaining.length > 0) {
    let matched = false;
    for (const sym of sortedSymbols) {
      if (remaining.startsWith(sym)) {
        tokens.push(sym);
        remaining = remaining.slice(sym.length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      // Unrecognized prefix character
      unknownTokens.push(remaining[0]);
      remaining = remaining.slice(1);
    }
  }

  return {
    valid: unknownTokens.length === 0,
    tokens,
    unknownTokens,
  };
}
