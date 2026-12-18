export interface RegexMatchItem {
  matchIndex: number;
  start: number;
  end: number;
  text: string;
  groups: (string | undefined)[];
  namedGroups: Record<string, string | undefined>;
}

export interface RegexEvalResult {
  valid: boolean;
  error?: string;
  matches: RegexMatchItem[];
  truncated: boolean;
  replacedText?: string;
  elapsedMs: number;
}

const ALLOWED_FLAGS = ['g', 'i', 'm', 's', 'u'] as const;

export function normalizeRegexFlags(flags: string): string {
  const set = new Set(flags.split(''));
  return ALLOWED_FLAGS.filter((f) => set.has(f)).join('');
}

export function evaluateRegex(
  pattern: string,
  flags: string,
  testString: string,
  replacement?: string,
  maxMatches = 2000
): RegexEvalResult {
  const startTime = performance.now();

  if (pattern === '') {
    return {
      valid: true,
      matches: [],
      truncated: false,
      replacedText: replacement !== undefined ? testString : undefined,
      elapsedMs: performance.now() - startTime,
    };
  }

  const normalizedFlags = normalizeRegexFlags(flags);
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, normalizedFlags);
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid regular expression',
      matches: [],
      truncated: false,
      elapsedMs: performance.now() - startTime,
    };
  }

  const matches: RegexMatchItem[] = [];
  let truncated = false;
  const isGlobal = normalizedFlags.includes('g');

  if (isGlobal) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(testString)) !== null) {
      if (matches.length >= maxMatches) {
        truncated = true;
        break;
      }
      matches.push({
        matchIndex: matches.length,
        start: m.index,
        end: m.index + m[0].length,
        text: m[0],
        groups: m.slice(1),
        namedGroups: m.groups ? { ...m.groups } : {},
      });
      if (m[0].length === 0) {
        if (regex.lastIndex >= testString.length) break;
        regex.lastIndex += 1;
      }
    }
  } else {
    const m = regex.exec(testString);
    if (m) {
      matches.push({
        matchIndex: 0,
        start: m.index,
        end: m.index + m[0].length,
        text: m[0],
        groups: m.slice(1),
        namedGroups: m.groups ? { ...m.groups } : {},
      });
    }
  }

  let replacedText: string | undefined;
  if (replacement !== undefined) {
    try {
      const replaceRegex = new RegExp(pattern, normalizedFlags);
      replacedText = testString.replace(replaceRegex, replacement);
    } catch {
      replacedText = testString;
    }
  }

  return {
    valid: true,
    matches,
    truncated,
    replacedText,
    elapsedMs: performance.now() - startTime,
  };
}
