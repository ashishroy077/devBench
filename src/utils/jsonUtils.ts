import type { SyntaxErrorInfo, TabWidthOption } from '../types/tools';
import { getByteSize } from './fileHelpers';
import {
  computeStructuralDiff,
  sortKeysRecursively,
  type StructuralDiffNode,
  type StructuralDiffSummary,
} from './structuralDiff';
import { computeTextDiff, type TextDiffResult } from './diffUtils';

export interface JsonStats {
  bytes: number;
  lines: number;
  keys: number;
  maxDepth: number;
}

export interface JsonFormatResult {
  valid: boolean;
  output: string;
  error?: SyntaxErrorInfo;
  stats: JsonStats;
}

function offsetToLineCol(text: string, offset: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let lastLineStart = 0;
  for (let i = 0; i < clamped; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
      lastLineStart = i + 1;
    }
  }
  return { line, column: clamped - lastLineStart + 1 };
}

export function extractJsonError(input: string, err: unknown): SyntaxErrorInfo {
  const message = err instanceof Error ? err.message : 'Invalid JSON';

  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return {
      message,
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }

  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const offset = Number(posMatch[1]);
    const { line, column } = offsetToLineCol(input, offset);
    return { message, line, column, offset };
  }

  // Fallback: handle empty input or EOF errors
  const lines = input.split('\n');
  const lastLine = Math.max(1, lines.length);
  const lastCol = Math.max(1, (lines[lastLine - 1]?.length ?? 0) + 1);
  return {
    message,
    line: input.trim() === '' ? 1 : lastLine,
    column: input.trim() === '' ? 1 : lastCol,
  };
}

function inspectJsonStats(value: unknown, text: string): JsonStats {
  let keys = 0;
  let maxDepth = 0;

  function walk(node: unknown, depth: number): void {
    if (depth > maxDepth) maxDepth = depth;
    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item, depth + 1);
      }
    } else if (node !== null && typeof node === 'object') {
      const entries = Object.values(node as Record<string, unknown>);
      keys += entries.length;
      for (const val of entries) {
        walk(val, depth + 1);
      }
    }
  }

  walk(value, 0);

  return {
    bytes: getByteSize(text),
    lines: text === '' ? 0 : text.split('\n').length,
    keys,
    maxDepth,
  };
}

export function validateAndFormatJson(
  input: string,
  options: { indent?: TabWidthOption; sortKeys?: boolean; minify?: boolean } = {}
): JsonFormatResult {
  const bytes = getByteSize(input);
  const lines = input === '' ? 0 : input.split('\n').length;

  if (input.trim() === '') {
    return {
      valid: false,
      output: '',
      error: { message: 'Input is empty. Paste JSON to validate or format.', line: 1, column: 1 },
      stats: { bytes, lines, keys: 0, maxDepth: 0 },
    };
  }

  try {
    let parsed = JSON.parse(input) as unknown;
    if (options.sortKeys) {
      parsed = sortKeysRecursively(parsed);
    }
    const space = options.minify
      ? undefined
      : options.indent === 'tab'
        ? '\t'
        : (options.indent ?? 2);
    const output = JSON.stringify(parsed, null, space);
    return {
      valid: true,
      output,
      stats: inspectJsonStats(parsed, output),
    };
  } catch (err) {
    return {
      valid: false,
      output: '',
      error: extractJsonError(input, err),
      stats: { bytes, lines, keys: 0, maxDepth: 0 },
    };
  }
}

export interface JsonDiffResult {
  valid: boolean;
  leftError?: SyntaxErrorInfo;
  rightError?: SyntaxErrorInfo;
  nodes: StructuralDiffNode[];
  summary: StructuralDiffSummary;
  textDiff?: TextDiffResult;
  leftFormatted?: string;
  rightFormatted?: string;
}

export function compareJson(
  leftInput: string,
  rightInput: string,
  options: { ignoreKeyOrder: boolean; indent?: 2 | 4 } = { ignoreKeyOrder: true }
): JsonDiffResult {
  const emptySummary: StructuralDiffSummary = {
    added: 0,
    removed: 0,
    modified: 0,
    reordered: 0,
    unchanged: 0,
    totalDifferences: 0,
  };

  let leftVal: unknown;
  let rightVal: unknown;
  let leftError: SyntaxErrorInfo | undefined;
  let rightError: SyntaxErrorInfo | undefined;

  if (leftInput.trim() === '') {
    leftError = { message: 'Left JSON is empty.', line: 1, column: 1 };
  } else {
    try {
      leftVal = JSON.parse(leftInput);
    } catch (err) {
      leftError = extractJsonError(leftInput, err);
    }
  }

  if (rightInput.trim() === '') {
    rightError = { message: 'Right JSON is empty.', line: 1, column: 1 };
  } else {
    try {
      rightVal = JSON.parse(rightInput);
    } catch (err) {
      rightError = extractJsonError(rightInput, err);
    }
  }

  if (leftError || rightError) {
    return {
      valid: false,
      leftError,
      rightError,
      nodes: [],
      summary: emptySummary,
    };
  }

  const { nodes, summary } = computeStructuralDiff(leftVal, rightVal, {
    ignoreKeyOrder: options.ignoreKeyOrder,
  });

  const indent = options.indent ?? 2;
  const normalizedLeft = options.ignoreKeyOrder ? sortKeysRecursively(leftVal) : leftVal;
  const normalizedRight = options.ignoreKeyOrder ? sortKeysRecursively(rightVal) : rightVal;
  const leftFormatted = JSON.stringify(normalizedLeft, null, indent);
  const rightFormatted = JSON.stringify(normalizedRight, null, indent);

  const textDiff = computeTextDiff(leftFormatted, rightFormatted, {
    granularity: 'line',
    ignoreWhitespace: false,
    ignoreCase: false,
  });

  return {
    valid: true,
    nodes,
    summary,
    textDiff,
    leftFormatted,
    rightFormatted,
  };
}
