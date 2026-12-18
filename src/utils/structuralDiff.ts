export type DiffKind = 'added' | 'removed' | 'modified' | 'reordered' | 'unchanged';

export interface StructuralDiffNode {
  path: string;
  key: string;
  kind: DiffKind;
  depth: number;
  leftValue?: unknown;
  rightValue?: unknown;
}

export interface StructuralDiffSummary {
  added: number;
  removed: number;
  modified: number;
  reordered: number;
  unchanged: number;
  totalDifferences: number;
}

export function sortKeysRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysRecursively);
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      sorted[key] = sortKeysRecursively(obj[key]);
    }
    return sorted;
  }
  return value;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function formatPathSegment(parentPath: string, key: string): string {
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
    return `${parentPath}.${key}`;
  }
  return `${parentPath}["${key.replace(/"/g, '\\"')}"]`;
}

export function formatValuePreview(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[Array(${value.length})]`;
  if (typeof value === 'object') return `{Object(${Object.keys(value as object).length})}`;
  return String(value);
}

export function computeStructuralDiff(
  left: unknown,
  right: unknown,
  options: { ignoreKeyOrder: boolean }
): { nodes: StructuralDiffNode[]; summary: StructuralDiffSummary } {
  const nodes: StructuralDiffNode[] = [];
  const summary: StructuralDiffSummary = {
    added: 0,
    removed: 0,
    modified: 0,
    reordered: 0,
    unchanged: 0,
    totalDifferences: 0,
  };

  function record(node: StructuralDiffNode): void {
    nodes.push(node);
    summary[node.kind] += 1;
    if (node.kind !== 'unchanged') {
      summary.totalDifferences += 1;
    }
  }

  function walk(lVal: unknown, rVal: unknown, path: string, key: string, depth: number): void {
    if (lVal === undefined && rVal !== undefined) {
      record({ path, key, kind: 'added', depth, rightValue: rVal });
      return;
    }
    if (lVal !== undefined && rVal === undefined) {
      record({ path, key, kind: 'removed', depth, leftValue: lVal });
      return;
    }

    if (isPlainObject(lVal) && isPlainObject(rVal)) {
      const lKeys = Object.keys(lVal);
      const rKeys = Object.keys(rVal);
      const allKeys = Array.from(new Set([...lKeys, ...rKeys]));
      if (options.ignoreKeyOrder) {
        allKeys.sort();
      }

      if (!options.ignoreKeyOrder) {
        const lCommon = lKeys.filter((k) => k in rVal);
        const rCommon = rKeys.filter((k) => k in lVal);
        const orderDiffers =
          lCommon.length === rCommon.length &&
          lCommon.some((k, idx) => rCommon[idx] !== k);
        if (orderDiffers) {
          record({
            path,
            key: `${key} (key order)`,
            kind: 'reordered',
            depth,
            leftValue: lCommon.join(', '),
            rightValue: rCommon.join(', '),
          });
        }
      }

      for (const k of allKeys) {
        const childPath = formatPathSegment(path, k);
        const hasL = Object.prototype.hasOwnProperty.call(lVal, k);
        const hasR = Object.prototype.hasOwnProperty.call(rVal, k);
        if (!hasL && hasR) {
          record({ path: childPath, key: k, kind: 'added', depth: depth + 1, rightValue: rVal[k] });
        } else if (hasL && !hasR) {
          record({ path: childPath, key: k, kind: 'removed', depth: depth + 1, leftValue: lVal[k] });
        } else {
          walk(lVal[k], rVal[k], childPath, k, depth + 1);
        }
      }
      return;
    }

    if (Array.isArray(lVal) && Array.isArray(rVal)) {
      const maxLen = Math.max(lVal.length, rVal.length);
      for (let i = 0; i < maxLen; i += 1) {
        const itemPath = `${path}[${i}]`;
        const itemKey = `[${i}]`;
        if (i >= lVal.length) {
          record({ path: itemPath, key: itemKey, kind: 'added', depth: depth + 1, rightValue: rVal[i] });
        } else if (i >= rVal.length) {
          record({ path: itemPath, key: itemKey, kind: 'removed', depth: depth + 1, leftValue: lVal[i] });
        } else {
          walk(lVal[i], rVal[i], itemPath, itemKey, depth + 1);
        }
      }
      return;
    }

    if (Object.is(lVal, rVal)) {
      record({ path, key, kind: 'unchanged', depth, leftValue: lVal, rightValue: rVal });
    } else {
      record({ path, key, kind: 'modified', depth, leftValue: lVal, rightValue: rVal });
    }
  }

  walk(left, right, '$', '$', 0);

  return { nodes, summary };
}
