import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ToolIcon } from '../components/ToolIcon';
import { TOOLS } from '../data/tools';
import type { ToolId } from '../types/tools';

const JsonFormatterPage = lazy(() =>
  import('./JsonFormatterPage').then((m) => ({ default: m.JsonFormatterPage }))
);
const YamlFormatterPage = lazy(() =>
  import('./YamlFormatterPage').then((m) => ({ default: m.YamlFormatterPage }))
);
const JsonDiffPage = lazy(() =>
  import('./JsonDiffPage').then((m) => ({ default: m.JsonDiffPage }))
);
const YamlDiffPage = lazy(() =>
  import('./YamlDiffPage').then((m) => ({ default: m.YamlDiffPage }))
);
const TextDiffPage = lazy(() =>
  import('./TextDiffPage').then((m) => ({ default: m.TextDiffPage }))
);
const RegexTesterPage = lazy(() =>
  import('./RegexTesterPage').then((m) => ({ default: m.RegexTesterPage }))
);
const ConverterPage = lazy(() =>
  import('./ConverterPage').then((m) => ({ default: m.ConverterPage }))
);
const JwtDecoderPage = lazy(() =>
  import('./JwtDecoderPage').then((m) => ({ default: m.JwtDecoderPage }))
);
const CodecPage = lazy(() =>
  import('./CodecPage').then((m) => ({ default: m.CodecPage }))
);
const TimeCronPage = lazy(() =>
  import('./TimeCronPage').then((m) => ({ default: m.TimeCronPage }))
);

interface ToolEntry {
  id: Exclude<ToolId, 'home'>;
  name: string;
  metricLabel: string;
  metricValue: string;
  path: string;
}

const TOOL_ENTRIES: ToolEntry[] = [
  {
    id: 'json',
    name: 'JSON Formatter',
    metricLabel: 'Format:',
    metricValue: 'Pretty · Minify',
    path: '/json',
  },
  {
    id: 'yaml',
    name: 'YAML Formatter',
    metricLabel: 'AST:',
    metricValue: 'Comments kept',
    path: '/yaml',
  },
  {
    id: 'json-diff',
    name: 'JSON Compare',
    metricLabel: 'Mode:',
    metricValue: 'JSONPath Diff',
    path: '/json-diff',
  },
  {
    id: 'yaml-diff',
    name: 'YAML Compare',
    metricLabel: 'Mode:',
    metricValue: 'Semantic / Raw',
    path: '/yaml-diff',
  },
  {
    id: 'text-diff',
    name: 'Text Diff',
    metricLabel: 'Granularity:',
    metricValue: 'Line · Word · Char',
    path: '/text-diff',
  },
  {
    id: 'regex',
    name: 'Regex Tester',
    metricLabel: 'Guard:',
    metricValue: '2s ReDoS Safe',
    path: '/regex',
  },
  {
    id: 'convert',
    name: 'Format Converter',
    metricLabel: 'Convert:',
    metricValue: 'JSON ↔ YAML ↔ CSV',
    path: '/convert',
  },
  {
    id: 'jwt',
    name: 'JWT Decoder',
    metricLabel: 'Verify:',
    metricValue: 'Claims & HMAC',
    path: '/jwt',
  },
  {
    id: 'codec',
    name: 'Base64 & URL',
    metricLabel: 'Codec:',
    metricValue: 'UTF-8 · Query',
    path: '/codec',
  },
  {
    id: 'time-cron',
    name: 'Time & Cron',
    metricLabel: 'Schedule:',
    metricValue: 'Epoch · Next Runs',
    path: '/time-cron',
  },
];

export const HomePage: React.FC = () => {
  const [toolFilter, setToolFilter] = useState('');
  const [selectedToolId, setSelectedToolId] = useState<Exclude<ToolId, 'home'>>('json');

  const filteredTools = useMemo(() => {
    const q = toolFilter.trim().toLowerCase();
    if (!q) return TOOL_ENTRIES;
    return TOOL_ENTRIES.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.metricValue.toLowerCase().includes(q) ||
        t.id.includes(q)
    );
  }, [toolFilter]);

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  const renderActiveTool = () => {
    switch (selectedToolId) {
      case 'json':
        return <JsonFormatterPage embedded />;
      case 'yaml':
        return <YamlFormatterPage embedded />;
      case 'json-diff':
        return <JsonDiffPage embedded />;
      case 'yaml-diff':
        return <YamlDiffPage embedded />;
      case 'text-diff':
        return <TextDiffPage embedded />;
      case 'regex':
        return <RegexTesterPage embedded />;
      case 'convert':
        return <ConverterPage embedded />;
      case 'jwt':
        return <JwtDecoderPage embedded />;
      case 'codec':
        return <CodecPage embedded />;
      case 'time-cron':
        return <TimeCronPage embedded />;
    }
  };

  return (
    <div className="mx-auto flex h-full max-w-[1440px] flex-col gap-4 p-4 sm:p-6">
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 items-stretch min-h-0">
        {/* Left Column: Inline Tool Switcher + Local Guarantees */}
        <aside className="lg:col-span-3 flex flex-col gap-4">
          <section className={`flex flex-1 flex-col p-4 ${cardSurface}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
                Tools
              </h2>
              <span className="font-mono text-[10.5px] text-[#2AC984]">
                {TOOL_ENTRIES.length} active
              </span>
            </div>

            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C95A6]" />
              <input
                type="text"
                value={toolFilter}
                onChange={(e) => setToolFilter(e.target.value)}
                placeholder="Filter tools..."
                aria-label="Filter tools"
                className="w-full rounded-lg bg-[#F7F8FA] py-2 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white dark:placeholder:text-[#7C8492]"
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2">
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
                    className={`group flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 cursor-pointer transition-all ${
                      selected
                        ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                        : 'bg-[#F7F8FA] hover:bg-[#EDF0F4] dark:bg-[#1C1E22] dark:hover:bg-[#22252A]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                          selected
                            ? 'bg-white/15 text-white'
                            : 'text-[#8C95A6] dark:text-[#7C8492]'
                        }`}
                      >
                        <ToolIcon id={tool.id} className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-[12.5px] font-semibold truncate ${
                            selected ? 'text-white' : 'text-[#111827] dark:text-white'
                          }`}
                        >
                          {tool.name}
                        </div>
                        <div
                          className={`text-[10.5px] truncate ${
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
                      <Link
                        to={tool.path}
                        onClick={(e) => e.stopPropagation()}
                        title={`Open ${tool.name} in dedicated view`}
                        className="rounded p-1 text-white/90 hover:bg-white/20 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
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

            {/* Compact Runtime Stepper */}
            <div className="mt-4 pt-3 border-t border-[#EDF0F4] dark:border-[#22252A]">
              <ol className="relative space-y-2 pl-5 text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
                <span
                  aria-hidden="true"
                  className="absolute left-[6px] top-1.5 bottom-1.5 w-[1.5px] bg-[#4A6CF7]"
                />
                {[
                  '100% browser-local execution',
                  'Isolated Web Worker threads',
                  'ReDoS 2s timeout protection',
                ].map((label) => (
                  <li key={label} className="relative leading-snug">
                    <span
                      aria-hidden="true"
                      className="absolute -left-5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#4A6CF7]/25"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#4A6CF7]" />
                    </span>
                    {label}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </aside>

        {/* Right Column: Live Interactive Tool Workspace */}
        <section className="lg:col-span-9 flex flex-col min-w-0 min-h-[620px]">
          <Suspense
            fallback={
              <div className={`flex flex-1 items-center justify-center p-8 text-xs font-mono text-[#8C95A6] ${cardSurface}`}>
                Loading tool workspace...
              </div>
            }
          >
            {renderActiveTool()}
          </Suspense>
        </section>
      </div>
    </div>
  );
};
