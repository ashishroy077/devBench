import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileCheck2,
  Play,
  Search,
  Settings,
  Terminal,
} from 'lucide-react';
import { ToolIcon } from '../components/ToolIcon';
import { TOOLS } from '../data/tools';
import type { ToolId } from '../types/tools';
import { computeTextDiff } from '../utils/diffUtils';
import { formatBytes, getByteSize } from '../utils/fileHelpers';
import { compareJson, validateAndFormatJson } from '../utils/jsonUtils';
import { evaluateRegex } from '../utils/regexUtils';
import { encodeStateToShareUrl } from '../utils/shareState';
import { formatValuePreview } from '../utils/structuralDiff';
import { compareYaml, validateAndFormatYaml } from '../utils/yamlUtils';

interface BentoToolEntry {
  id: Exclude<ToolId, 'home'>;
  name: string;
  metricLabel: string;
  metricValue: string;
  path: string;
  headlineStat: string;
  subStat: string;
  sampleState: Record<string, unknown>;
  samplePreview: string;
}

const BENTO_TOOLS: BentoToolEntry[] = [
  {
    id: 'json',
    name: 'JSON Formatter',
    metricLabel: 'Parser:',
    metricValue: 'Valid · 9 keys',
    path: '/json',
    headlineStat: '279 B',
    subStat: '17 lines · 0 outbound calls',
    sampleState: {
      input: '{\n  "service": "devbench",\n  "clientSideOnly": true,\n  "workers": ["compute", "regex"]\n}',
      indent: 2,
      sortKeys: false,
      minify: false,
    },
    samplePreview: '{\n  "service": "devbench",\n  "clientSideOnly": true,\n  "workers": ["compute", "regex"]\n}',
  },
  {
    id: 'yaml',
    name: 'YAML Formatter',
    metricLabel: 'AST:',
    metricValue: 'Comments kept',
    path: '/yaml',
    headlineStat: '344 B',
    subStat: '18 lines · CST preserved',
    sampleState: {
      input: '# Production deployment\napiVersion: apps/v1\nkind: Deployment\nspec:\n  replicas: 2\n',
      indent: 2,
      sortKeys: false,
    },
    samplePreview: '# Production deployment\napiVersion: apps/v1\nkind: Deployment\nspec:\n  replicas: 2',
  },
  {
    id: 'json-diff',
    name: 'JSON Compare',
    metricLabel: 'Mode:',
    metricValue: 'JSONPath Diff',
    path: '/json-diff',
    headlineStat: '6 diffs',
    subStat: '+2 added · ~4 modified',
    sampleState: {
      left: '{\n  "service": "api",\n  "replicas": 2\n}',
      right: '{\n  "service": "api",\n  "replicas": 4,\n  "tls": true\n}',
      ignoreKeyOrder: true,
      viewMode: 'structural',
    },
    samplePreview: '~ $.replicas: 2 -> 4\n+ $.tls: true',
  },
  {
    id: 'yaml-diff',
    name: 'YAML Compare',
    metricLabel: 'Mode:',
    metricValue: 'Semantic / Raw',
    path: '/yaml-diff',
    headlineStat: '5 diffs',
    subStat: 'Parsed YAML equivalence',
    sampleState: {
      left: 'service: auth\nreplicas: 2\n',
      right: 'replicas: 4\nservice: auth\nstrict: true\n',
      compareMode: 'structural',
      rawLayout: 'side-by-side',
      ignoreKeyOrder: true,
    },
    samplePreview: '~ $.replicas: 2 -> 4\n+ $.strict: true',
  },
  {
    id: 'text-diff',
    name: 'Text Diff',
    metricLabel: 'Engine:',
    metricValue: 'Line / Word / Char',
    path: '/text-diff',
    headlineStat: '+5 / -5',
    subStat: 'Side-by-side & unified',
    sampleState: {
      left: 'listen 80;\ngzip off;\n',
      right: 'listen 443 ssl;\ngzip on;\n',
      mode: 'side-by-side',
      granularity: 'line',
      ignoreWhitespace: false,
      ignoreCase: false,
    },
    samplePreview: '- listen 80;\n+ listen 443 ssl;',
  },
  {
    id: 'regex',
    name: 'Regex Tester',
    metricLabel: 'Guard:',
    metricValue: '2s ReDoS Safe',
    path: '/regex',
    headlineStat: '0.6 ms',
    subStat: '2 matches · Named groups',
    sampleState: {
      pattern: '(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)',
      flags: 'gm',
      testString: 'v1.0.0\nrelease 2.14.3',
      replacement: 'v$1.$2.$3',
    },
    samplePreview: '/(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)/gm',
  },
];

interface QuickRunItem {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  delta: string;
  statusColor?: string;
  path: string;
  state: Record<string, unknown>;
}

const QUICK_RUNS: QuickRunItem[] = [
  {
    id: 'run-json',
    title: 'Format JSON Payload',
    subtitle: '2 spaces · key stats',
    amount: '279 B',
    delta: 'Valid JSON',
    path: '/json',
    state: BENTO_TOOLS[0].sampleState,
  },
  {
    id: 'run-yaml',
    title: 'Validate K8s YAML',
    subtitle: 'Preserve comments',
    amount: '344 B',
    delta: 'Valid YAML',
    path: '/yaml',
    state: BENTO_TOOLS[1].sampleState,
  },
  {
    id: 'run-diff',
    title: 'Compare JSON Diff',
    subtitle: 'Ignore key order',
    amount: '6 diffs',
    delta: 'JSONPath',
    path: '/json-diff',
    state: BENTO_TOOLS[2].sampleState,
  },
  {
    id: 'run-regex',
    title: 'Test SemVer Regex',
    subtitle: 'Worker protected',
    amount: '2 hits',
    delta: '0.6 ms',
    path: '/regex',
    state: BENTO_TOOLS[5].sampleState,
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [toolFilter, setToolFilter] = useState('');
  const [selectedToolId, setSelectedToolId] = useState<Exclude<ToolId, 'home'>>('json');
  const [selectedRunId, setSelectedRunId] = useState<string>('run-json');
  const [middleMode, setMiddleMode] = useState<'runs' | 'scratch'>('runs');
  const [scratch, setScratch] = useState(BENTO_TOOLS[0].samplePreview);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedPreview, setCopiedPreview] = useState(false);

  const filteredTools = useMemo(() => {
    const q = toolFilter.trim().toLowerCase();
    if (!q) return BENTO_TOOLS;
    return BENTO_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.metricValue.toLowerCase().includes(q) ||
        t.id.includes(q)
    );
  }, [toolFilter]);

  const activeTool = useMemo(
    () => BENTO_TOOLS.find((t) => t.id === selectedToolId) ?? BENTO_TOOLS[0],
    [selectedToolId]
  );

  const activeRun = useMemo(
    () => QUICK_RUNS.find((r) => r.id === selectedRunId) ?? QUICK_RUNS[0],
    [selectedRunId]
  );

  const scratchAnalysis = useMemo(() => {
    const trimmed = scratch.trim();
    const bytes = getByteSize(scratch);
    if (!trimmed) {
      return {
        kind: 'empty' as const,
        status: 'Empty',
        detail: 'Paste JSON, YAML, or text',
        bytes,
        targetPath: '/json',
      };
    }
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      const res = validateAndFormatJson(scratch);
      return {
        kind: 'json' as const,
        status: res.valid ? 'Valid JSON' : `Error L${res.error?.line ?? 1}`,
        detail: res.valid ? `${res.stats.keys} keys · depth ${res.stats.maxDepth}` : (res.error?.message ?? 'Invalid'),
        bytes,
        targetPath: '/json',
      };
    }
    const yRes = validateAndFormatYaml(scratch);
    if (trimmed.includes(':') || trimmed.startsWith('#') || trimmed.startsWith('- ')) {
      return {
        kind: 'yaml' as const,
        status: yRes.valid ? 'Valid YAML' : `Error L${yRes.error?.line ?? 1}`,
        detail: `${yRes.stats.lines} lines`,
        bytes,
        targetPath: '/yaml',
      };
    }
    return {
      kind: 'text' as const,
      status: 'Text / Log',
      detail: `${scratch.split('\n').length} lines`,
      bytes,
      targetPath: '/regex',
    };
  }, [scratch]);

  const sharePreview = useMemo(() => {
    return encodeStateToShareUrl(activeTool.path, activeTool.sampleState);
  }, [activeTool]);

  const livePreview = useMemo(() => {
    const state = activeTool.sampleState;
    if (activeTool.id === 'json') {
      const res = validateAndFormatJson(String(state.input ?? ''), { indent: 2 });
      return {
        badge: res.valid ? 'Formatted JSON' : 'Invalid JSON',
        copyText: res.output,
        lines: res.output.split('\n').map((text) => ({ kind: 'code' as const, text })),
      };
    }
    if (activeTool.id === 'yaml') {
      const res = validateAndFormatYaml(String(state.input ?? ''), { indent: 2 });
      return {
        badge: res.valid ? 'Formatted YAML' : 'Invalid YAML',
        copyText: res.output,
        lines: res.output.split('\n').map((text) => ({ kind: 'code' as const, text })),
      };
    }
    if (activeTool.id === 'json-diff' || activeTool.id === 'yaml-diff') {
      const left = String(state.left ?? '');
      const right = String(state.right ?? '');
      const res =
        activeTool.id === 'json-diff'
          ? compareJson(left, right, { ignoreKeyOrder: true })
          : compareYaml(left, right, { ignoreKeyOrder: true });
      const diffs = res.nodes.filter((n) => n.kind !== 'unchanged');
      const lines = diffs.map((n) => ({
        kind: n.kind === 'added' ? ('add' as const) : n.kind === 'removed' ? ('del' as const) : ('mod' as const),
        text:
          n.kind === 'added'
            ? `+ ${n.path}: ${formatValuePreview(n.rightValue)}`
            : n.kind === 'removed'
              ? `- ${n.path}: ${formatValuePreview(n.leftValue)}`
              : `~ ${n.path}: ${formatValuePreview(n.leftValue)} → ${formatValuePreview(n.rightValue)}`,
      }));
      return {
        badge: `${res.summary.totalDifferences} structural diffs`,
        copyText: lines.map((l) => l.text).join('\n'),
        lines,
      };
    }
    if (activeTool.id === 'text-diff') {
      const res = computeTextDiff(String(state.left ?? ''), String(state.right ?? ''), {
        granularity: 'line',
        ignoreWhitespace: false,
        ignoreCase: false,
      });
      const lines = res.unifiedLines.map((row) => ({
        kind: row.kind === 'added' ? ('add' as const) : row.kind === 'removed' ? ('del' as const) : ('code' as const),
        text: `${row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : ' '} ${row.text}`,
      }));
      return {
        badge: `+${res.stats.additions} / -${res.stats.deletions} lines`,
        copyText: res.unifiedPatch,
        lines,
      };
    }

    // Regex live preview
    const pattern = String(state.pattern ?? '');
    const flags = String(state.flags ?? 'g');
    const testString = String(state.testString ?? '');
    const res = evaluateRegex(pattern, flags, testString);
    const lines = [
      { kind: 'mod' as const, text: `/${pattern}/${flags}` },
      ...res.matches.map((m) => ({
        kind: 'add' as const,
        text: `#${m.matchIndex + 1} "${m.text}" [${m.start}..${m.end}] ${Object.entries(m.namedGroups)
          .map(([k, v]) => `${k}=${v ?? ''}`)
          .join(' ')}`,
      })),
    ];
    return {
      badge: `${res.matches.length} matches`,
      copyText: lines.map((l) => l.text).join('\n'),
      lines,
    };
  }, [activeTool]);

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(livePreview.copyText);
      setCopiedPreview(true);
      window.setTimeout(() => setCopiedPreview(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const launchWithState = (path: string, state: Record<string, unknown>) => {
    const built = encodeStateToShareUrl(path, state);
    if (!built.isTooLarge) {
      navigate(`${path}?s=${built.encoded}`);
    } else {
      navigate(path);
    }
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(sharePreview.url);
      setCopiedHash(true);
      window.setTimeout(() => setCopiedHash(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const cycleNextTool = () => {
    const idx = BENTO_TOOLS.findIndex((t) => t.id === selectedToolId);
    const next = BENTO_TOOLS[(idx + 1) % BENTO_TOOLS.length];
    setSelectedToolId(next.id);
  };

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <div className="mx-auto max-w-[1400px] p-4 sm:p-6 space-y-4">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-white">
          Developer Workbench
        </h1>
        <span className="font-mono text-[11px] text-[#8C95A6] dark:text-[#7C8492]">
          6 Client-Side Tools · Zero Server Calls
        </span>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        {/* Left Column: Tool Selector Card (Dribbble Asset List Style) */}
        <section className={`lg:col-span-4 flex flex-col p-4 ${cardSurface}`}>
          {/* Search Input */}
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C95A6]" />
            <input
              type="text"
              value={toolFilter}
              onChange={(e) => setToolFilter(e.target.value)}
              placeholder="Search..."
              aria-label="Filter tools"
              className="w-full rounded-lg bg-[#F7F8FA] py-2 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white dark:placeholder:text-[#7C8492]"
            />
          </div>

          {/* Scrollable Tool Rows */}
          <div className="flex-1 overflow-y-auto pr-1.5 space-y-2 max-h-[500px]">
            {filteredTools.map((tool) => {
              const selected = tool.id === selectedToolId;
              const meta = TOOLS.find((t) => t.id === tool.id);
              return (
                <div
                  key={tool.id}
                  onClick={() => setSelectedToolId(tool.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedToolId(tool.id);
                    }
                  }}
                  className={`group flex items-center justify-between gap-3 rounded-lg px-3.5 py-3 cursor-pointer transition-all ${
                    selected
                      ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                      : 'bg-[#F7F8FA] hover:bg-[#EDF0F4] dark:bg-[#1C1E22] dark:hover:bg-[#22252A]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        selected
                          ? 'bg-white/15 text-white'
                          : 'text-[#8C95A6] dark:text-[#7C8492]'
                      }`}
                    >
                      <ToolIcon id={tool.id} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] font-semibold truncate ${
                          selected ? 'text-white' : 'text-[#111827] dark:text-white'
                        }`}
                      >
                        {tool.name}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          selected ? 'text-white/90' : 'text-[#8C95A6] dark:text-[#7C8492]'
                        }`}
                      >
                        {tool.metricLabel}{' '}
                        <span
                          className={
                            selected
                              ? 'font-medium text-white'
                              : 'font-medium text-[#25B979] dark:text-[#2AC984]'
                          }
                        >
                          {tool.metricValue}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selected ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(tool.path);
                      }}
                      title={`Open ${tool.name}`}
                      className="rounded-md p-1 text-white/90 hover:bg-white/20 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  ) : (
                    meta?.shortcut && (
                      <span className="font-mono text-[10px] text-[#9CA3AF] dark:text-[#555C68]">
                        ⌥{meta.shortcut}
                      </span>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Two-Tier Bento Cards */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Top Card: Active Tool Overview & Area Sparkline */}
          <section className={`p-5 ${cardSurface}`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Left Info & Dual Emerald CTAs */}
              <div className="space-y-4 md:w-[36%] shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7931A]/15 text-[#F7931A]">
                    <ToolIcon id={activeTool.id} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono text-base font-bold text-[#F7931A]">
                      {activeTool.headlineStat}
                    </div>
                    <div className="text-xs font-medium text-[#25B979] dark:text-[#2AC984]">
                      {activeTool.subStat}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={cycleNextTool}
                      title="Cycle next tool"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#4B5563] hover:bg-[#EDF0F4] dark:bg-[#1E2024] dark:text-[#9CA3AF] dark:hover:text-white transition-colors"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(activeTool.path)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-gradient px-4 py-2 text-xs font-semibold text-white shadow-emerald-glow hover:opacity-95 transition-opacity"
                    >
                      Open {activeTool.name}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => launchWithState(activeTool.path, activeTool.sampleState)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-gradient-soft px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <Play className="h-3 w-3" />
                    Launch with Sample
                  </button>
                </div>
              </div>

              {/* Right: Live Computed Output Preview */}
              <div className="flex-1 flex flex-col rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] dark:border-[#24272C] dark:bg-[#1C1E22] overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#E8ECF0] px-3 py-1.5 dark:border-[#24272C]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
                      Live Preview
                    </span>
                    <span className="rounded bg-[#2AC984]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#138850] dark:text-[#2AC984]">
                      {livePreview.badge}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPreview}
                    title="Copy preview output"
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white transition-colors"
                  >
                    {copiedPreview ? (
                      <>
                        <Check className="h-3 w-3 text-[#2AC984]" />
                        <span className="text-[#2AC984]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="h-28 overflow-auto p-3 font-mono text-[11.5px] leading-relaxed">
                  {livePreview.lines.map((line, idx) => (
                    <div
                      key={idx}
                      className={
                        line.kind === 'add'
                          ? 'text-[#138850] dark:text-[#47DE97]'
                          : line.kind === 'del'
                            ? 'text-[#DC3545] dark:text-[#F87171]'
                            : line.kind === 'mod'
                              ? 'text-[#D97706] dark:text-[#FBBF24]'
                              : 'text-[#374151] dark:text-[#D1D5DB]'
                      }
                    >
                      {line.text || '\u00A0'}
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          </section>

          {/* Bottom Split: Presets/Scratchpad & Execution Details */}
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12">
            {/* Bottom-Middle: Quick Runs / Scratchpad Card */}
            <section className={`md:col-span-7 flex flex-col p-4 ${cardSurface}`}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
                  <button
                    type="button"
                    onClick={() => setMiddleMode('runs')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      middleMode === 'runs'
                        ? 'bg-white text-[#111827] shadow-sm dark:bg-[#25282D] dark:text-white'
                        : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                    }`}
                  >
                    Quick Runs
                  </button>
                  <button
                    type="button"
                    onClick={() => setMiddleMode('scratch')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      middleMode === 'scratch'
                        ? 'bg-white text-[#111827] shadow-sm dark:bg-[#25282D] dark:text-white'
                        : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                    }`}
                  >
                    Scratchpad
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#8C95A6] dark:text-[#7C8492]">
                  {middleMode === 'runs' ? `${QUICK_RUNS.length} presets` : scratchAnalysis.status}
                </span>
              </div>

              {middleMode === 'runs' ? (
                <div className="flex-1 overflow-y-auto pr-1.5 space-y-4 max-h-[285px]">
                  {/* Pending / Active Buffer Section */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#111827] dark:text-white">
                      Active Buffer (1)
                    </div>
                    <div
                      onClick={() => setMiddleMode('scratch')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setMiddleMode('scratch');
                        }
                      }}
                      className="flex items-center justify-between gap-3 rounded-lg bg-[#F7F8FA] px-3 py-2.5 cursor-pointer hover:bg-[#EDF0F4] dark:bg-[#1C1E22] dark:hover:bg-[#22252A] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Terminal className="h-4 w-4 shrink-0 text-[#8C95A6]" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111827] dark:text-white truncate">
                            Live Scratchpad
                          </div>
                          <div className="text-[11px] font-medium text-[#D4A017] dark:text-[#EAB308]">
                            {scratchAnalysis.status}
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-xs font-semibold text-[#111827] dark:text-white">
                          {formatBytes(scratchAnalysis.bytes)}
                        </div>
                        <div className="text-[10.5px] text-[#8C95A6]">click to edit</div>
                      </div>
                    </div>
                  </div>

                  {/* Saved Samples Section */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#111827] dark:text-white">
                      Ready Workspaces ({QUICK_RUNS.length})
                    </div>
                    <div className="space-y-2">
                      {QUICK_RUNS.map((run) => {
                        const isActive = run.id === selectedRunId;
                        return (
                          <div
                            key={run.id}
                            onClick={() => setSelectedRunId(run.id)}
                            onDoubleClick={() => launchWithState(run.path, run.state)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') launchWithState(run.path, run.state);
                            }}
                            className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition-all ${
                              isActive
                                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                                : 'bg-[#F7F8FA] hover:bg-[#EDF0F4] dark:bg-[#1C1E22] dark:hover:bg-[#22252A]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileCheck2
                                className={`h-4 w-4 shrink-0 ${
                                  isActive ? 'text-white' : 'text-[#8C95A6]'
                                }`}
                              />
                              <div className="min-w-0">
                                <div
                                  className={`text-xs font-semibold truncate ${
                                    isActive ? 'text-white' : 'text-[#111827] dark:text-white'
                                  }`}
                                >
                                  {run.title}
                                </div>
                                <div
                                  className={`text-[11px] truncate ${
                                    isActive ? 'text-white/85' : 'text-[#8C95A6] dark:text-[#7C8492]'
                                  }`}
                                >
                                  {run.subtitle}
                                </div>
                              </div>
                            </div>

                            <div className="text-right font-mono shrink-0">
                              <div
                                className={`text-xs font-semibold ${
                                  isActive ? 'text-white' : 'text-[#111827] dark:text-white'
                                }`}
                              >
                                {run.amount}
                              </div>
                              <div
                                className={`text-[10.5px] ${
                                  isActive ? 'text-white/85' : 'text-[#8C95A6] dark:text-[#7C8492]'
                                }`}
                              >
                                {run.delta}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2.5">
                  <textarea
                    value={scratch}
                    onChange={(e) => setScratch(e.target.value)}
                    rows={7}
                    placeholder="Paste JSON, YAML, or text here..."
                    aria-label="Home scratchpad buffer"
                    className="flex-1 w-full resize-none rounded-lg bg-[#F7F8FA] p-3 font-mono text-xs leading-relaxed text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#2AC984]">
                      {scratchAnalysis.detail}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        launchWithState(scratchAnalysis.targetPath, {
                          input: scratch,
                          testString: scratch,
                          indent: 2,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-gradient px-3 py-1.5 text-[11px] font-semibold text-white shadow-emerald-glow"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      Open in Tool
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Bottom-Right: Execution Details + Royal-Blue 4-Step Timeline */}
            <section className={`md:col-span-5 flex flex-col justify-between p-4 ${cardSurface}`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">
                    Execution Details
                  </h2>
                  <button
                    type="button"
                    onClick={() => launchWithState(activeRun.path, activeRun.state)}
                    className="text-[11px] font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                  >
                    Run Preset →
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <div className="text-[10.5px] text-[#8C95A6] dark:text-[#7C8492]">
                      Permalink Hash:
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyShareUrl}
                      title="Copy compressed URL hash"
                      className="group mt-0.5 flex items-center gap-1.5 text-left font-mono text-[11px] text-[#2F76E8] hover:underline dark:text-[#4B89F5] break-all"
                    >
                      <span className="truncate max-w-[230px]">
                        #/{activeTool.id}?s={sharePreview.encoded.slice(0, 28)}...
                      </span>
                      {copiedHash ? (
                        <Check className="h-3 w-3 shrink-0 text-[#2AC984]" />
                      ) : (
                        <Copy className="h-3 w-3 shrink-0 opacity-70 group-hover:opacity-100" />
                      )}
                    </button>
                  </div>

                  <div>
                    <div className="text-[10.5px] text-[#8C95A6] dark:text-[#7C8492]">
                      Execution Runtime:
                    </div>
                    <div className="font-semibold text-[#111827] dark:text-white">
                      Local Web Worker (Isolated)
                    </div>
                  </div>

                  <div>
                    <div className="text-[10.5px] text-[#8C95A6] dark:text-[#7C8492]">
                      Selected Tool:
                    </div>
                    <div className="font-semibold text-[#111827] dark:text-white">
                      {activeTool.name} · {activeTool.headlineStat}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Step Royal-Blue Vertical Timeline */}
              <div className="mt-4 pt-3 border-t border-[#EDF0F4] dark:border-[#22252A]">
                <ol className="relative space-y-2.5 pl-5 text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
                  <span
                    aria-hidden="true"
                    className="absolute left-[6px] top-1.5 bottom-1.5 w-[1.5px] bg-[#4A6CF7]"
                  />
                  {[
                    'Payload parsed locally in browser',
                    'Offloaded to Web Worker thread',
                    'Syntax & ReDoS checks verified',
                    'Ready to export or share hash',
                  ].map((stepLabel) => (
                    <li key={stepLabel} className="relative leading-snug">
                      <span
                        aria-hidden="true"
                        className="absolute -left-5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#4A6CF7]/25"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4A6CF7]" />
                      </span>
                      {stepLabel}
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
