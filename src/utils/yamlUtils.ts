import { parseDocument, stringify } from 'yaml';
import type { SyntaxErrorInfo } from '../types/tools';
import { getByteSize } from './fileHelpers';
import {
  computeStructuralDiff,
  sortKeysRecursively,
  type StructuralDiffNode,
  type StructuralDiffSummary,
} from './structuralDiff';
import { computeTextDiff, type TextDiffResult } from './diffUtils';

export interface YamlStats {
  bytes: number;
  lines: number;
  documents: number;
}

export interface YamlFormatResult {
  valid: boolean;
  output: string;
  asJson?: string;
  error?: SyntaxErrorInfo;
  warnings: string[];
  commentsPreserved: boolean;
  stats: YamlStats;
}

export function validateAndFormatYaml(
  input: string,
  options: { indent?: 2 | 4; sortKeys?: boolean } = {}
): YamlFormatResult {
  const bytes = getByteSize(input);
  const lines = input === '' ? 0 : input.split('\n').length;

  if (input.trim() === '') {
    return {
      valid: false,
      output: '',
      error: { message: 'Input is empty. Paste YAML to validate or format.', line: 1, column: 1 },
      warnings: [],
      commentsPreserved: true,
      stats: { bytes, lines, documents: 0 },
    };
  }

  const indent = options.indent ?? 2;
  const doc = parseDocument(input, { prettyErrors: true });

  if (doc.errors.length > 0) {
    const first = doc.errors[0];
    const pos = first.linePos?.[0];
    return {
      valid: false,
      output: '',
      error: {
        message: first.message.split('\n')[0] || 'Invalid YAML syntax',
        line: pos?.line ?? 1,
        column: pos?.col ?? 1,
      },
      warnings: doc.warnings.map((w) => w.message),
      commentsPreserved: false,
      stats: { bytes, lines, documents: 1 },
    };
  }

  const jsValue = doc.toJS();
  let output: string;
  let commentsPreserved = true;

  if (options.sortKeys) {
    const sorted = sortKeysRecursively(jsValue);
    output = stringify(sorted, { indent });
    commentsPreserved = false;
  } else {
    output = doc.toString({ indent });
  }

  let asJson: string | undefined;
  try {
    asJson = JSON.stringify(jsValue, null, 2);
  } catch {
    asJson = undefined;
  }

  return {
    valid: true,
    output,
    asJson,
    warnings: doc.warnings.map((w) => w.message),
    commentsPreserved,
    stats: {
      bytes: getByteSize(output),
      lines: output === '' ? 0 : output.split('\n').length,
      documents: 1,
    },
  };
}

export interface YamlDiffResult {
  valid: boolean;
  leftError?: SyntaxErrorInfo;
  rightError?: SyntaxErrorInfo;
  nodes: StructuralDiffNode[];
  summary: StructuralDiffSummary;
  structuralTextDiff?: TextDiffResult;
  rawTextDiff: TextDiffResult;
}

export function compareYaml(
  leftInput: string,
  rightInput: string,
  options: { ignoreKeyOrder: boolean } = { ignoreKeyOrder: true }
): YamlDiffResult {
  const emptySummary: StructuralDiffSummary = {
    added: 0,
    removed: 0,
    modified: 0,
    reordered: 0,
    unchanged: 0,
    totalDifferences: 0,
  };

  const rawTextDiff = computeTextDiff(leftInput, rightInput, {
    granularity: 'line',
    ignoreWhitespace: false,
    ignoreCase: false,
  });

  let leftError: SyntaxErrorInfo | undefined;
  let rightError: SyntaxErrorInfo | undefined;
  let leftVal: unknown;
  let rightVal: unknown;

  if (leftInput.trim() === '') {
    leftError = { message: 'Left YAML is empty.', line: 1, column: 1 };
  } else {
    const leftDoc = parseDocument(leftInput, { prettyErrors: true });
    if (leftDoc.errors.length > 0) {
      const err = leftDoc.errors[0];
      const pos = err.linePos?.[0];
      leftError = {
        message: err.message.split('\n')[0] || 'Invalid YAML',
        line: pos?.line ?? 1,
        column: pos?.col ?? 1,
      };
    } else {
      leftVal = leftDoc.toJS();
    }
  }

  if (rightInput.trim() === '') {
    rightError = { message: 'Right YAML is empty.', line: 1, column: 1 };
  } else {
    const rightDoc = parseDocument(rightInput, { prettyErrors: true });
    if (rightDoc.errors.length > 0) {
      const err = rightDoc.errors[0];
      const pos = err.linePos?.[0];
      rightError = {
        message: err.message.split('\n')[0] || 'Invalid YAML',
        line: pos?.line ?? 1,
        column: pos?.col ?? 1,
      };
    } else {
      rightVal = rightDoc.toJS();
    }
  }

  if (leftError || rightError) {
    return {
      valid: false,
      leftError,
      rightError,
      nodes: [],
      summary: emptySummary,
      rawTextDiff,
    };
  }

  const { nodes, summary } = computeStructuralDiff(leftVal, rightVal, {
    ignoreKeyOrder: options.ignoreKeyOrder,
  });

  const normLeft = stringify(options.ignoreKeyOrder ? sortKeysRecursively(leftVal) : leftVal, {
    indent: 2,
  });
  const normRight = stringify(options.ignoreKeyOrder ? sortKeysRecursively(rightVal) : rightVal, {
    indent: 2,
  });

  const structuralTextDiff = computeTextDiff(normLeft, normRight, {
    granularity: 'line',
    ignoreWhitespace: false,
    ignoreCase: false,
  });

  return {
    valid: true,
    nodes,
    summary,
    structuralTextDiff,
    rawTextDiff,
  };
}
