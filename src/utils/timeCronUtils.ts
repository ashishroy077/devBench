export interface TimestampConversionResult {
  valid: boolean;
  error?: string;
  seconds: number;
  milliseconds: number;
  isoUtc: string;
  localFormatted: string;
  rfc2822: string;
  relative: string;
  detectedAs: string;
}

function formatRelativeTime(targetMs: number, nowMs: number): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  if (Math.abs(diffSec) < 5) return 'just now';
  const abs = Math.abs(diffSec);
  const suffix = diffSec >= 0 ? 'from now' : 'ago';
  if (abs < 60) return `${abs}s ${suffix}`;
  const mins = Math.floor(abs / 60);
  if (mins < 60) return `${mins}m ${abs % 60}s ${suffix}`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h ${mins % 60}m ${suffix}`;
  const days = Math.floor(hours / 24);
  if (days < 365) return `${days}d ${hours % 24}h ${suffix}`;
  const years = Math.floor(days / 365);
  return `${years}y ${days % 365}d ${suffix}`;
}

export function parseTimestampInput(
  raw: string,
  nowMs = Date.now()
): TimestampConversionResult {
  const trimmed = raw.trim();
  const empty = {
    valid: false,
    seconds: 0,
    milliseconds: 0,
    isoUtc: '',
    localFormatted: '',
    rfc2822: '',
    relative: '',
    detectedAs: '',
  };

  if (!trimmed) {
    return { ...empty, error: 'Enter a Unix timestamp (sec/ms) or ISO/date string.' };
  }

  let date: Date;
  let detectedAs = 'Date string';

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { ...empty, error: 'Numeric timestamp is out of range.' };
    }
    // Heuristic: < 1e11 treated as seconds (~year 5138), >= 1e11 as milliseconds
    if (Math.abs(num) < 1e11) {
      date = new Date(num * 1000);
      detectedAs = 'Unix seconds';
    } else {
      date = new Date(num);
      detectedAs = 'Unix milliseconds';
    }
  } else {
    const parsed = Date.parse(trimmed);
    if (Number.isNaN(parsed)) {
      return { ...empty, error: `Could not parse "${trimmed}" as a timestamp or date.` };
    }
    date = new Date(parsed);
    detectedAs = 'ISO / Date string';
  }

  if (Number.isNaN(date.getTime())) {
    return { ...empty, error: 'Invalid date value.' };
  }

  const ms = date.getTime();
  return {
    valid: true,
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    isoUtc: date.toISOString(),
    localFormatted: date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short',
    }),
    rfc2822: date.toUTCString(),
    relative: formatRelativeTime(ms, nowMs),
    detectedAs,
  };
}

export interface CronExplainResult {
  valid: boolean;
  error?: string;
  summary: string;
  fields: {
    minute: string;
    hour: string;
    dayOfMonth: string;
    month: string;
    dayOfWeek: string;
  };
  nextRuns: { iso: string; local: string }[];
}

const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const DOW_NAMES: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

const DOW_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_LABELS = [
  '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseCronToken(
  token: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  wrapSevenToZero = false
): Set<number> {
  const result = new Set<number>();

  const resolveNum = (raw: string): number => {
    const low = raw.toLowerCase();
    if (aliases && low in aliases) return aliases[low];
    if (!/^\d+$/.test(raw)) throw new Error(`Invalid token "${raw}"`);
    let val = Number(raw);
    if (wrapSevenToZero && val === 7) val = 0;
    if (val < min || val > max) {
      throw new Error(`Value ${raw} out of range [${min}..${max}]`);
    }
    return val;
  };

  for (const part of token.split(',')) {
    if (!part) throw new Error(`Empty list item in "${token}"`);
    const [rangePart, stepPart] = part.split('/');
    if (part.split('/').length > 2) throw new Error(`Invalid step syntax "${part}"`);

    const step = stepPart !== undefined ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step < 1) {
      throw new Error(`Invalid step "${stepPart}"`);
    }

    let start: number;
    let end: number;

    if (rangePart === '*') {
      start = min;
      end = max;
    } else if (rangePart.includes('-')) {
      const [a, b] = rangePart.split('-');
      if (rangePart.split('-').length !== 2) throw new Error(`Invalid range "${rangePart}"`);
      start = resolveNum(a);
      end = resolveNum(b);
      if (start > end) {
        throw new Error(`Range start ${start} exceeds end ${end}`);
      }
    } else {
      start = resolveNum(rangePart);
      end = stepPart !== undefined ? max : start;
    }

    for (let v = start; v <= end; v += step) {
      result.add(wrapSevenToZero && v === 7 ? 0 : v);
    }
  }

  return result;
}

function describeField(raw: string, unit: string, labels?: string[]): string {
  if (raw === '*') return `every ${unit}`;
  if (raw.startsWith('*/')) return `every ${raw.slice(2)} ${unit}s`;
  if (labels) {
    return raw
      .split(',')
      .map((part) => {
        if (part.includes('-')) {
          const [a, b] = part.split('-');
          const na = DOW_NAMES[a.toLowerCase()] ?? MONTH_NAMES[a.toLowerCase()] ?? Number(a);
          const nb = DOW_NAMES[b.toLowerCase()] ?? MONTH_NAMES[b.toLowerCase()] ?? Number(b);
          return `${labels[na === 7 ? 0 : na] ?? a}–${labels[nb === 7 ? 0 : nb] ?? b}`;
        }
        const n = DOW_NAMES[part.toLowerCase()] ?? MONTH_NAMES[part.toLowerCase()] ?? Number(part);
        return labels[n === 7 ? 0 : n] ?? part;
      })
      .join(', ');
  }
  return raw;
}

export function explainAndComputeCron(
  expression: string,
  fromDate = new Date(),
  count = 8
): CronExplainResult {
  const emptyFields = { minute: '', hour: '', dayOfMonth: '', month: '', dayOfWeek: '' };
  const trimmed = expression.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter a 5-field cron expression.', summary: '', fields: emptyFields, nextRuns: [] };
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length !== 5) {
    return {
      valid: false,
      error: `Expected 5 fields (minute hour day-of-month month day-of-week), got ${parts.length}.`,
      summary: '',
      fields: emptyFields,
      nextRuns: [],
    };
  }

  const [minRaw, hourRaw, domRaw, monRaw, dowRaw] = parts;

  try {
    const mins = parseCronToken(minRaw, 0, 59);
    const hours = parseCronToken(hourRaw, 0, 23);
    const doms = parseCronToken(domRaw, 1, 31);
    const months = parseCronToken(monRaw, 1, 12, MONTH_NAMES);
    const dows = parseCronToken(dowRaw, 0, 7, DOW_NAMES, true);

    const fields = {
      minute: describeField(minRaw, 'minute'),
      hour: describeField(hourRaw, 'hour'),
      dayOfMonth: describeField(domRaw, 'day'),
      month: describeField(monRaw, 'month', MONTH_LABELS),
      dayOfWeek: describeField(dowRaw, 'weekday', DOW_LABELS),
    };

    const summaryParts: string[] = [];
    if (minRaw === '*' && hourRaw === '*') {
      summaryParts.push('Every minute');
    } else if (minRaw.startsWith('*/') && hourRaw === '*') {
      summaryParts.push(`Every ${minRaw.slice(2)} minutes`);
    } else if (hourRaw === '*') {
      summaryParts.push(`At minute ${minRaw} of every hour`);
    } else if (hourRaw.startsWith('*/')) {
      summaryParts.push(`At minute ${minRaw}, every ${hourRaw.slice(2)} hours`);
    } else {
      const hh = /^\d+$/.test(hourRaw) ? hourRaw.padStart(2, '0') : hourRaw;
      const mm = /^\d+$/.test(minRaw) ? minRaw.padStart(2, '0') : minRaw;
      summaryParts.push(`At ${hh}:${mm}`);
    }

    if (domRaw !== '*') summaryParts.push(`on day ${fields.dayOfMonth}`);
    if (monRaw !== '*') summaryParts.push(`in ${fields.month}`);
    if (dowRaw !== '*') summaryParts.push(`on ${fields.dayOfWeek}`);

    const nextRuns: { iso: string; local: string }[] = [];
    const cursor = new Date(fromDate.getTime());
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);

    // Scan up to 1 year (525,600 minutes) to find next `count` matching runs
    const maxSteps = 525600;
    const domWild = domRaw === '*';
    const dowWild = dowRaw === '*';

    for (let step = 0; step < maxSteps && nextRuns.length < count; step += 1) {
      const m = cursor.getMonth() + 1;
      const d = cursor.getDate();
      const w = cursor.getDay();
      const h = cursor.getHours();
      const min = cursor.getMinutes();

      const domMatch = doms.has(d);
      const dowMatch = dows.has(w);
      const dayMatches =
        !domWild && !dowWild ? domMatch || dowMatch : domMatch && dowMatch;

      if (months.has(m) && dayMatches && hours.has(h) && mins.has(min)) {
        nextRuns.push({
          iso: cursor.toISOString(),
          local: cursor.toLocaleString(undefined, {
            weekday: 'short',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }
      cursor.setMinutes(cursor.getMinutes() + 1);
    }

    return {
      valid: true,
      summary: summaryParts.join(', '),
      fields,
      nextRuns,
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid cron expression',
      summary: '',
      fields: emptyFields,
      nextRuns: [],
    };
  }
}
