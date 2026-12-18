import { describe, expect, it } from 'vitest';
import { compareJson, validateAndFormatJson } from '../jsonUtils';
import { compareYaml, validateAndFormatYaml } from '../yamlUtils';
import { computeTextDiff } from '../diffUtils';
import { evaluateRegex } from '../regexUtils';
import { decodeStateFromEncoded, encodeStateToShareUrl } from '../shareState';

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
