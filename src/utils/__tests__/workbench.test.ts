import { describe, expect, it } from 'vitest';
import { compareJson, validateAndFormatJson } from '../jsonUtils';
import { compareYaml, validateAndFormatYaml } from '../yamlUtils';
import { computeTextDiff } from '../diffUtils';
import { evaluateRegex } from '../regexUtils';
import { decodeStateFromEncoded, encodeStateToShareUrl } from '../shareState';
import { decodeJwt } from '../jwtUtils';
import { encodeBase64Utf8, parseQueryParams, runCodec } from '../codecUtils';
import { explainAndComputeCron, parseTimestampInput } from '../timeCronUtils';
import { convertFormat } from '../convertUtils';

describe('jsonUtils', () => {
  it('formats, sorts keys, and minifies valid JSON', () => {
    const raw = '{"b":1,"a":{"d":4,"c":3}}';
    const pretty = validateAndFormatJson(raw, { indent: 2, sortKeys: true });
    expect(pretty.valid).toBe(true);
    expect(pretty.output).toBe('{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "b": 1\n}');
    expect(pretty.stats.keys).toBe(4);

    const mini = validateAndFormatJson(pretty.output, { minify: true });
    expect(mini.valid).toBe(true);
    expect(mini.output).toBe('{"a":{"c":3,"d":4},"b":1}');
  });

  it('reports line and column on invalid JSON', () => {
    const invalid = '{\n  "a": 1,\n  "b": \n}';
    const res = validateAndFormatJson(invalid);
    expect(res.valid).toBe(false);
    expect(res.error).toBeDefined();
    expect(res.error!.line).toBeGreaterThanOrEqual(3);
  });

  it('compares JSON structurally with ignoreKeyOrder', () => {
    const left = '{"a":1,"b":2}';
    const right = '{"b":2,"a":1}';
    const ignored = compareJson(left, right, { ignoreKeyOrder: true });
    expect(ignored.valid).toBe(true);
    expect(ignored.summary.totalDifferences).toBe(0);

    const strict = compareJson(left, right, { ignoreKeyOrder: false });
    expect(strict.valid).toBe(true);
    expect(strict.summary.reordered).toBe(1);
  });

  it('detects added, removed, and modified JSONPaths', () => {
    const left = '{"name":"app","oldKey":true,"items":[1,2]}';
    const right = '{"name":"devBench","newKey":42,"items":[1,3,4]}';
    const diff = compareJson(left, right, { ignoreKeyOrder: true });
    expect(diff.valid).toBe(true);
    expect(diff.summary.added).toBe(2); // $.newKey and $.items[2]
    expect(diff.summary.removed).toBe(1); // $.oldKey
    expect(diff.summary.modified).toBe(2); // $.name and $.items[1]
    expect(diff.nodes.some((n) => n.path === '$.items[1]' && n.kind === 'modified')).toBe(true);
  });
});

describe('yamlUtils', () => {
  it('formats YAML while preserving comments', () => {
    const raw = '# header comment\nservice:  api\nports:\n- 80\n';
    const res = validateAndFormatYaml(raw, { indent: 2, sortKeys: false });
    expect(res.valid).toBe(true);
    expect(res.commentsPreserved).toBe(true);
    expect(res.output).toContain('# header comment');
    expect(JSON.parse(res.asJson!)).toEqual({ service: 'api', ports: [80] });
  });

  it('reports line and column on invalid YAML', () => {
    const bad = 'service:\n  ports: [80, 443\n';
    const res = validateAndFormatYaml(bad);
    expect(res.valid).toBe(false);
    expect(res.error?.line).toBeGreaterThanOrEqual(2);
  });

  it('compares YAML structurally ignoring formatting & key order', () => {
    const left = '# c1\na: 1\nb: 2\n';
    const right = 'b: 2\na: 1\n';
    const diff = compareYaml(left, right, { ignoreKeyOrder: true });
    expect(diff.valid).toBe(true);
    expect(diff.summary.totalDifferences).toBe(0);
  });
});

describe('diffUtils', () => {
  it('computes line diff with ignoreCase and ignoreWhitespace', () => {
    const diff = computeTextDiff('Hello World\nfoo', 'hello world\nbar', {
      granularity: 'line',
      ignoreWhitespace: true,
      ignoreCase: true,
    });
    expect(diff.stats.unchanged).toBe(1);
    expect(diff.stats.additions).toBe(1);
    expect(diff.stats.deletions).toBe(1);
  });

  it('computes word and char granularity diffs', () => {
    const wordDiff = computeTextDiff('hello world', 'hello devbench', {
      granularity: 'word',
      ignoreWhitespace: false,
      ignoreCase: false,
    });
    expect(wordDiff.tokenChanges.some((c) => c.added && c.value.includes('devbench'))).toBe(true);
  });
});

describe('regexUtils', () => {
  it('evaluates matches, named groups, and replace preview safely', () => {
    const res = evaluateRegex(
      '(?<name>[a-z]+)=(\\d+)',
      'g',
      'a=10 b=20',
      '$<name>:$2'
    );
    expect(res.valid).toBe(true);
    expect(res.matches).toHaveLength(2);
    expect(res.matches[0].namedGroups.name).toBe('a');
    expect(res.matches[1].groups[1]).toBe('20');
    expect(res.replacedText).toBe('a:10 b:20');
  });

  it('guards against infinite loops on zero-length matches', () => {
    const res = evaluateRegex('a*', 'g', 'bbb');
    expect(res.valid).toBe(true);
    expect(res.matches.length).toBeGreaterThan(0);
  });

  it('reports invalid regex syntax cleanly', () => {
    const res = evaluateRegex('([unclosed', 'g', 'abc');
    expect(res.valid).toBe(false);
    expect(res.error).toBeDefined();
  });
});

describe('shareState', () => {
  it('roundtrips compressed state via URL hash', () => {
    const payload = { input: '{"hello":"world"}', indent: 2, sortKeys: true };
    const built = encodeStateToShareUrl('/json', payload, 'https://example.github.io/devBench/');
    expect(built.url).toContain('#/json?s=');
    expect(built.isWarning).toBe(false);
    expect(built.isTooLarge).toBe(false);
    const decoded = decodeStateFromEncoded<typeof payload>(built.encoded);
    expect(decoded).toEqual(payload);
  });
});

describe('jwtUtils', () => {
  it('decodes JWT header, payload, and expiration status', () => {
    const header = encodeBase64Utf8(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), true);
    const payload = encodeBase64Utf8(JSON.stringify({ sub: 'user_1', exp: 2000000000 }), true);
    const token = `${header}.${payload}.sig`;
    const active = decodeJwt(token, 1900000000);
    expect(active.valid).toBe(true);
    expect(active.algorithm).toBe('HS256');
    expect(active.status).toBe('valid-time');

    const expired = decodeJwt(token, 2100000000);
    expect(expired.status).toBe('expired');
  });
});

describe('codecUtils', () => {
  it('encodes and decodes UTF-8 Base64 including URL-safe mode', () => {
    const text = 'hello devBench 🚀';
    const encoded = runCodec(text, 'base64', 'encode', { urlSafeBase64: true });
    expect(encoded.valid).toBe(true);
    expect(encoded.output).not.toContain('=');
    const decoded = runCodec(encoded.output, 'base64', 'decode', { urlSafeBase64: true });
    expect(decoded.valid).toBe(true);
    expect(decoded.output).toBe(text);
  });

  it('parses URL query parameters cleanly', () => {
    const params = parseQueryParams('https://devbench.app/?tool=json&tab=2');
    expect(params).toEqual([
      { key: 'tool', value: 'json' },
      { key: 'tab', value: '2' },
    ]);
  });
});

describe('timeCronUtils', () => {
  it('converts Unix seconds and ISO timestamps', () => {
    const sec = parseTimestampInput('1700000000', 1700000000 * 1000);
    expect(sec.valid).toBe(true);
    expect(sec.detectedAs).toBe('Unix seconds');
    expect(sec.isoUtc).toBe('2023-11-14T22:13:20.000Z');
  });

  it('explains 5-field cron expressions and computes next runs', () => {
    const cron = explainAndComputeCron('0 9 * * 1-5', new Date('2026-12-18T00:00:00Z'), 3);
    expect(cron.valid).toBe(true);
    expect(cron.summary).toContain('09:00');
    expect(cron.nextRuns).toHaveLength(3);
  });
});

describe('convertUtils', () => {
  it('converts between JSON, YAML, and CSV', () => {
    const yamlRes = convertFormat('[{"name":"api","port":8080}]', 'json', 'yaml');
    expect(yamlRes.valid).toBe(true);
    expect(yamlRes.output).toContain('name: api');

    const csvRes = convertFormat(yamlRes.output, 'yaml', 'csv');
    expect(csvRes.valid).toBe(true);
    expect(csvRes.output).toBe('name,port\napi,8080');

    const jsonRes = convertFormat(csvRes.output, 'csv', 'json');
    expect(jsonRes.valid).toBe(true);
    expect(JSON.parse(jsonRes.output)).toEqual([{ name: 'api', port: '8080' }]);
  });
});
