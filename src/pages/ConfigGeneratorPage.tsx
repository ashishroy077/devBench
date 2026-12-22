import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  GITIGNORE_PRESETS,
  generateDockerCompose,
  generateGitignore,
  generateNginxConfig,
  type GitignorePresetId,
} from '../utils/configGenerators';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type ConfigTab = 'gitignore' | 'compose' | 'nginx';

export const ConfigGeneratorPage: React.FC = () => {
  useDocumentMeta({
    title: 'Config Generators: .gitignore, docker-compose.yml & nginx.conf | DevBench',
    description:
      'Generate ready-to-paste .gitignore, docker-compose.yml, and nginx.conf files locally in your browser with zero uploads.',
    canonicalPath: '/tools/config-generator',
  });

  const [tab, setTab] = useState<ConfigTab>('gitignore');
  const [copied, setCopied] = useState(false);

  // .gitignore state
  const [gitignoreSelected, setGitignoreSelected] = useState<GitignorePresetId[]>([
    'env',
    'node',
    'vscode',
    'macos',
  ]);

  // compose state
  const [appName, setAppName] = useState('web');
  const [hostPort, setHostPort] = useState('8080');
  const [containerPort, setContainerPort] = useState('3000');
  const [db, setDb] = useState<'none' | 'postgres' | 'mysql'>('postgres');
  const [redis, setRedis] = useState(false);
  const [envFile, setEnvFile] = useState(true);

  // nginx state
  const [nginxMode, setNginxMode] = useState<'spa' | 'proxy' | 'redirect'>('spa');
  const [domain, setDomain] = useState('example.com');
  const [upstreamPort, setUpstreamPort] = useState('3000');
  const [rootPath, setRootPath] = useState('/var/www/app/dist');
  const [targetUrl, setTargetUrl] = useState('https://example.com');
  const [gzip, setGzip] = useState(true);
  const [securityHeaders, setSecurityHeaders] = useState(true);

  const togglePreset = (id: GitignorePresetId) => {
    setGitignoreSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const output = useMemo(() => {
    if (tab === 'gitignore') return generateGitignore(gitignoreSelected);
    if (tab === 'compose') {
      return generateDockerCompose({ appName, hostPort, containerPort, db, redis, envFile });
    }
    return generateNginxConfig({
      mode: nginxMode,
      domain,
      upstreamPort,
      targetUrl,
      rootPath,
      gzip,
      securityHeaders,
    });
  }, [
    tab,
    gitignoreSelected,
    appName,
    hostPort,
    containerPort,
    db,
    redis,
    envFile,
    nginxMode,
    domain,
    upstreamPort,
    targetUrl,
    rootPath,
    gzip,
    securityHeaders,
  ]);

  const filename =
    tab === 'gitignore' ? '.gitignore' : tab === 'compose' ? 'compose.yaml' : 'nginx.conf';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
          Config Generators
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Repeat-use generators for <code className="font-mono">.gitignore</code>,{' '}
          <code className="font-mono">compose.yaml</code>, and{' '}
          <code className="font-mono">nginx.conf</code>. 100% client-side.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'gitignore', label: '.gitignore' },
            { id: 'compose', label: 'docker-compose' },
            { id: 'nginx', label: 'nginx.conf' },
          ] as { id: ConfigTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold font-mono transition-colors ${
              tab === t.id
                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:text-[#111827] dark:border-[#24272C] dark:bg-[#151719] dark:text-[#9CA3AF]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className={`${cardSurface} lg:col-span-5 space-y-4`}>
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Options</h2>

          {tab === 'gitignore' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              {GITIGNORE_PRESETS.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 cursor-pointer dark:border-[#282B30] dark:bg-[#1C1E22]"
                >
                  <input
                    type="checkbox"
                    checked={gitignoreSelected.includes(p.id)}
                    onChange={() => togglePreset(p.id)}
                    className="accent-[#2AC984]"
                  />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          )}

          {tab === 'compose' && (
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[#111827] dark:text-white">Service name</span>
                <input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="font-medium text-[#111827] dark:text-white">Host port</span>
                  <input
                    value={hostPort}
                    onChange={(e) => setHostPort(e.target.value)}
                    className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#111827] dark:text-white">Container port</span>
                  <input
                    value={containerPort}
                    onChange={(e) => setContainerPort(e.target.value)}
                    className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-[#111827] dark:text-white">Database</span>
                <select
                  value={db}
                  onChange={(e) => setDb(e.target.value as 'none' | 'postgres' | 'mysql')}
                  className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                >
                  <option value="postgres">PostgreSQL 16 (with named volume)</option>
                  <option value="mysql">MySQL 8.4 (with named volume)</option>
                  <option value="none">None</option>
                </select>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[#4B5563] dark:text-[#9CA3AF]">
                <input type="checkbox" checked={redis} onChange={(e) => setRedis(e.target.checked)} className="accent-[#2AC984]" />
                Include Redis 7
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[#4B5563] dark:text-[#9CA3AF]">
                <input type="checkbox" checked={envFile} onChange={(e) => setEnvFile(e.target.checked)} className="accent-[#2AC984]" />
                Load <code className="font-mono">.env</code> file
              </label>
            </div>
          )}

          {tab === 'nginx' && (
            <div className="space-y-3 text-xs">
              <div className="flex gap-1.5">
                {(['spa', 'proxy', 'redirect'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setNginxMode(m)}
                    className={`flex-1 rounded-lg py-1.5 font-semibold capitalize ${
                      nginxMode === m
                        ? 'bg-emerald-gradient text-white'
                        : 'border border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-[#111827] dark:text-white">Domain</span>
                <input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                />
              </label>
              {nginxMode === 'spa' && (
                <label className="block space-y-1">
                  <span className="font-medium text-[#111827] dark:text-white">Root path</span>
                  <input
                    value={rootPath}
                    onChange={(e) => setRootPath(e.target.value)}
                    className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                  />
                </label>
              )}
              {nginxMode === 'proxy' && (
                <label className="block space-y-1">
                  <span className="font-medium text-[#111827] dark:text-white">Upstream port</span>
                  <input
                    value={upstreamPort}
                    onChange={(e) => setUpstreamPort(e.target.value)}
                    className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                  />
                </label>
              )}
              {nginxMode === 'redirect' && (
                <label className="block space-y-1">
                  <span className="font-medium text-[#111827] dark:text-white">Redirect target URL</span>
                  <input
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 font-mono dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                  />
                </label>
              )}
              {nginxMode !== 'redirect' && (
                <>
                  <label className="flex items-center gap-2 cursor-pointer text-[#4B5563] dark:text-[#9CA3AF]">
                    <input type="checkbox" checked={gzip} onChange={(e) => setGzip(e.target.checked)} className="accent-[#2AC984]" />
                    Enable gzip compression
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#4B5563] dark:text-[#9CA3AF]">
                    <input
                      type="checkbox"
                      checked={securityHeaders}
                      onChange={(e) => setSecurityHeaders(e.target.checked)}
                      className="accent-[#2AC984]"
                    />
                    Include baseline security headers
                  </label>
                </>
              )}
            </div>
          )}
        </section>

        <section className={`${cardSurface} lg:col-span-7 flex flex-col gap-3`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-xs font-bold text-[#111827] dark:text-white">{filename}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3 py-1.5 text-xs font-semibold text-white shadow-emerald-glow hover:opacity-95"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
          <pre className="flex-1 overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-4 font-mono text-xs leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
            <code>{output}</code>
          </pre>
        </section>
      </div>
    </div>
  );
};
