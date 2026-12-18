import {
  createTwoFilesPatch,
  diffChars,
  diffLines,
  diffWords,
  type Change,
} from 'diff';

export type DiffGranularity = 'line' | 'word' | 'char';

export interface UnifiedLineRow {
  kind: 'added' | 'removed' | 'unchanged';
  leftLineNumber: number | null;
  rightLineNumber: number | null;
  text: string;
}

export interface InlineToken {
  text: string;
  changed: boolean;
}

export interface SideBySideRow {
  leftLineNumber: number | null;
  rightLineNumber: number | null;
  leftText: string | null;
  rightText: string | null;
  leftKind: 'removed' | 'modified' | 'unchanged' | 'empty';
  rightKind: 'added' | 'modified' | 'unchanged' | 'empty';
  leftTokens?: InlineToken[];
  rightTokens?: InlineToken[];
}

export interface TextDiffStats {
  additions: number;
  deletions: number;
  unchanged: number;
}

export interface TextDiffResult {
  granularity: DiffGranularity;
  unifiedLines: UnifiedLineRow[];
  sideBySideRows: SideBySideRow[];
  tokenChanges: Change[];
  stats: TextDiffStats;
  unifiedPatch: string;
}

function splitLinesPreserve(value: string): string[] {
  if (value === '') return [];
  const lines = value.split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

function buildInlinePairTokens(leftLine: string, rightLine: string): {
  leftTokens: InlineToken[];
  rightTokens: InlineToken[];
} {
  const parts = diffWords(leftLine, rightLine);
  const leftTokens: InlineToken[] = [];
  const rightTokens: InlineToken[] = [];

  for (const part of parts) {
    if (part.added) {
      rightTokens.push({ text: part.value, changed: true });
    } else if (part.removed) {
      leftTokens.push({ text: part.value, changed: true });
    } else {
      leftTokens.push({ text: part.value, changed: false });
      rightTokens.push({ text: part.value, changed: false });
    }
  }

  return { leftTokens, rightTokens };
}

export function computeTextDiff(
  leftInput: string,
  rightInput: string,
  options: {
    granularity: DiffGranularity;
    ignoreWhitespace: boolean;
    ignoreCase: boolean;
  }
): TextDiffResult {
  const leftNorm = options.ignoreCase ? leftInput.toLowerCase() : leftInput;
  const rightNorm = options.ignoreCase ? rightInput.toLowerCase() : rightInput;

  const unifiedPatch = createTwoFilesPatch('left.txt', 'right.txt', leftInput, rightInput);

  if (options.granularity === 'word' || options.granularity === 'char') {
    const tokenChanges =
      options.granularity === 'word'
        ? diffWords(leftNorm, rightNorm, { ignoreWhitespace: options.ignoreWhitespace })
        : diffChars(leftNorm, rightNorm);

    let additions = 0;
    let deletions = 0;
    let unchanged = 0;
    for (const c of tokenChanges) {
      const len = c.count ?? c.value.length;
      if (c.added) additions += len;
      else if (c.removed) deletions += len;
      else unchanged += len;
    }

    return {
      granularity: options.granularity,
      unifiedLines: [],
      sideBySideRows: [],
      tokenChanges,
      stats: { additions, deletions, unchanged },
      unifiedPatch,
    };
  }

  // Line-level diff (also used for unified & side-by-side rows)
  // Note: When ignoreCase is enabled, we compute changes on lowercased text,
  // then map line counts back to the original casing for display!
  const lineChanges = diffLines(leftNorm, rightNorm, {
    ignoreWhitespace: options.ignoreWhitespace,
  });

  const origLeftLines = leftInput === '' ? [] : leftInput.split('\n');
  const origRightLines = rightInput === '' ? [] : rightInput.split('\n');

  const unifiedLines: UnifiedLineRow[] = [];
  const sideBySideRows: SideBySideRow[] = [];

  let leftLineNum = 1;
  let rightLineNum = 1;
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;

  let i = 0;
  while (i < lineChanges.length) {
    const change = lineChanges[i];
    const next = i + 1 < lineChanges.length ? lineChanges[i + 1] : undefined;

    if (change.removed && next && next.added) {
      const removedCount = splitLinesPreserve(change.value).length;
      const addedCount = splitLinesPreserve(next.value).length;
      const removedTexts = Array.from({ length: removedCount }, (_, idx) => {
        const line = origLeftLines[leftLineNum - 1 + idx];
        return line !== undefined ? line : '';
      });
      const addedTexts = Array.from({ length: addedCount }, (_, idx) => {
        const line = origRightLines[rightLineNum - 1 + idx];
        return line !== undefined ? line : '';
      });

      for (let r = 0; r < removedCount; r += 1) {
        unifiedLines.push({
          kind: 'removed',
          leftLineNumber: leftLineNum + r,
          rightLineNumber: null,
          text: removedTexts[r],
        });
        deletions += 1;
      }
      for (let a = 0; a < addedCount; a += 1) {
        unifiedLines.push({
          kind: 'added',
          leftLineNumber: null,
          rightLineNumber: rightLineNum + a,
          text: addedTexts[a],
        });
        additions += 1;
      }

      const maxRows = Math.max(removedCount, addedCount);
      for (let rowIdx = 0; rowIdx < maxRows; rowIdx += 1) {
        const hasLeft = rowIdx < removedCount;
        const hasRight = rowIdx < addedCount;
        if (hasLeft && hasRight) {
          const { leftTokens, rightTokens } = buildInlinePairTokens(
            removedTexts[rowIdx],
            addedTexts[rowIdx]
          );
          sideBySideRows.push({
            leftLineNumber: leftLineNum + rowIdx,
            rightLineNumber: rightLineNum + rowIdx,
            leftText: removedTexts[rowIdx],
            rightText: addedTexts[rowIdx],
            leftKind: 'modified',
            rightKind: 'modified',
            leftTokens,
            rightTokens,
          });
        } else if (hasLeft) {
          sideBySideRows.push({
            leftLineNumber: leftLineNum + rowIdx,
            rightLineNumber: null,
            leftText: removedTexts[rowIdx],
            rightText: null,
            leftKind: 'removed',
            rightKind: 'empty',
          });
        } else {
          sideBySideRows.push({
            leftLineNumber: null,
            rightLineNumber: rightLineNum + rowIdx,
            leftText: null,
            rightText: addedTexts[rowIdx],
            leftKind: 'empty',
            rightKind: 'added',
          });
        }
      }

      leftLineNum += removedCount;
      rightLineNum += addedCount;
      i += 2;
      continue;
    }

    const lines = splitLinesPreserve(change.value);
    if (change.added) {
      for (let idx = 0; idx < lines.length; idx += 1) {
        const text = origRightLines[rightLineNum - 1] ?? lines[idx];
        unifiedLines.push({
          kind: 'added',
          leftLineNumber: null,
          rightLineNumber: rightLineNum,
          text,
        });
        sideBySideRows.push({
          leftLineNumber: null,
          rightLineNumber: rightLineNum,
          leftText: null,
          rightText: text,
          leftKind: 'empty',
          rightKind: 'added',
        });
        rightLineNum += 1;
        additions += 1;
      }
    } else if (change.removed) {
      for (let idx = 0; idx < lines.length; idx += 1) {
        const text = origLeftLines[leftLineNum - 1] ?? lines[idx];
        unifiedLines.push({
          kind: 'removed',
          leftLineNumber: leftLineNum,
          rightLineNumber: null,
          text,
        });
        sideBySideRows.push({
          leftLineNumber: leftLineNum,
          rightLineNumber: null,
          leftText: text,
          rightText: null,
          leftKind: 'removed',
          rightKind: 'empty',
        });
        leftLineNum += 1;
        deletions += 1;
      }
    } else {
      for (let idx = 0; idx < lines.length; idx += 1) {
        const leftText = origLeftLines[leftLineNum - 1] ?? lines[idx];
        const rightText = origRightLines[rightLineNum - 1] ?? lines[idx];
        unifiedLines.push({
          kind: 'unchanged',
          leftLineNumber: leftLineNum,
          rightLineNumber: rightLineNum,
          text: leftText,
        });
        sideBySideRows.push({
          leftLineNumber: leftLineNum,
          rightLineNumber: rightLineNum,
          leftText,
          rightText,
          leftKind: 'unchanged',
          rightKind: 'unchanged',
        });
        leftLineNum += 1;
        rightLineNum += 1;
        unchanged += 1;
      }
    }
    i += 1;
  }

  return {
    granularity: 'line',
    unifiedLines,
    sideBySideRows,
    tokenChanges: lineChanges,
    stats: { additions, deletions, unchanged },
    unifiedPatch,
  };
}
