import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BookOpen, CornerDownLeft, Gauge, GitBranch, Home, Moon, Search, Sun, Trophy } from 'lucide-react';
import { TOOLS } from '../data/tools';
import { COMPARISONS } from '../data/comparisons';
import { GUIDES } from '../data/guides';
import { ERROR_FIXES } from '../data/errors';
import { REPOS } from '../data/repos';
import { usePreferences } from '../contexts/PreferencesContext';
import { ToolIcon } from './ToolIcon';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

function fuzzyScore(text: string, query: string): number {
  if (!query) return 1;
  const hay = text.toLowerCase();
  const needle = query.toLowerCase().trim();
  if (hay.includes(needle)) return 100 - hay.indexOf(needle);

  let qi = 0;
  for (let i = 0; i < hay.length && qi < needle.length; i += 1) {
    if (hay[i] === needle[qi]) qi += 1;
  }
  return qi === needle.length ? 20 : 0;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { prefs, toggleTheme } = usePreferences();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const toolItems: PaletteItem[] = TOOLS.map((tool) => ({
      id: tool.id,
      title: tool.title,
      subtitle: tool.description,
      keywords: [tool.shortTitle, tool.category, ...tool.keywords],
      icon: <ToolIcon id={tool.id} className="h-4 w-4" />,
      shortcut: tool.shortcut ? `⌥${tool.shortcut}` : undefined,
      action: () => {
        navigate(tool.path);
        onClose();
      },
    }));

    const comparisonItems: PaletteItem[] = COMPARISONS.map((c) => ({
      id: `cmp-${c.slug}`,
      title: c.title,
      subtitle: `${c.category} · ${c.verdict.oneLiner}`,
      keywords: ['compare', 'benchmark', c.toolA, c.toolB, c.category, c.slug],
      icon: <Gauge className="h-4 w-4" />,
      action: () => {
        navigate(`/compare/${c.slug}`);
        onClose();
      },
    }));

    const guideItems: PaletteItem[] = GUIDES.map((g) => ({
      id: `guide-${g.slug}`,
      title: g.title,
      subtitle: g.summary,
      keywords: ['guide', 'cheat-sheet', g.slug, g.category],
      icon: <BookOpen className="h-4 w-4" />,
      action: () => {
        navigate(`/guides/${g.slug}`);
        onClose();
      },
    }));

    const errorItems: PaletteItem[] = ERROR_FIXES.map((e) => ({
      id: `err-${e.slug}`,
      title: e.title,
      subtitle: e.quickFix,
      keywords: ['error', 'fix', e.slug, e.category],
      icon: <AlertTriangle className="h-4 w-4" />,
      action: () => {
        navigate(`/errors/${e.slug}`);
        onClose();
      },
    }));

    const repoItems: PaletteItem[] = REPOS.map((r) => ({
      id: `repo-${r.slug}`,
      title: `${r.name} (${r.repo})`,
      subtitle: `${r.replaces ? `Replaces ${r.replaces} · ` : ''}${r.oneLiner}`,
      keywords: ['repo', 'github', r.slug, r.repo, r.owner, r.replaces, r.language, ...r.categories],
      icon: <GitBranch className="h-4 w-4" />,
      action: () => {
        navigate(`/repos/${r.slug}`);
        onClose();
      },
    }));

    return [
      {
        id: 'action-leaderboard',
        title: 'CLI Speed Benchmark Leaderboard',
        subtitle: 'Verified real-machine medians across comparisons',
        keywords: ['leaderboard', 'speed', 'benchmark', 'ranking'],
        icon: <Trophy className="h-4 w-4" />,
        action: () => {
          navigate('/leaderboard');
          onClose();
        },
      },
      ...comparisonItems,
      ...guideItems,
      ...repoItems,
      ...errorItems,
      ...toolItems,
      {
        id: 'action-home',
        title: 'DevBench Home',
        subtitle: 'Comparisons, free client-side tools, and newsletter',
        keywords: ['home', 'overview', 'start'],
        icon: <Home className="h-4 w-4" />,
        action: () => {
          navigate('/');
          onClose();
        },
      },
      {
        id: 'action-theme',
        title: `Switch to ${prefs.theme === 'dark' ? 'Light' : 'Dark'} Interface`,
        subtitle: 'Toggle dashboard color mode',
        keywords: ['theme', 'dark', 'light', 'mode', 'appearance'],
        icon: prefs.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        action: () => {
          toggleTheme();
          onClose();
        },
      },
    ];
  }, [navigate, onClose, prefs.theme, toggleTheme]);

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    return items
      .map((item) => {
        const score = Math.max(
          fuzzyScore(item.title, query),
          fuzzyScore(item.subtitle, query) * 0.6,
          ...item.keywords.map((k) => fuzzyScore(k, query) * 0.9)
        );
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[14vh] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E8ECF0] bg-white shadow-2xl dark:border-[#24272C] dark:bg-[#151719]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-[#EDF0F4] px-3.5 py-3 dark:border-[#22252A]">
          <Search className="h-4 w-4 text-[#2AC984] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools or commands..."
            className="w-full bg-transparent text-sm text-[#111827] placeholder:text-[#8C95A6] focus:outline-none dark:text-white"
          />
          <kbd className="rounded-md bg-[#F7F8FA] px-1.5 py-0.5 font-mono text-[10px] text-[#8C95A6] dark:bg-[#1E2024]">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-1.5 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8C95A6]">
              No matching commands.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-all ${
                    active
                      ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                      : 'text-[#4B5563] dark:text-[#9CA3AF]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-white' : 'text-[#8C95A6]'}>
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate">{item.title}</div>
                      <div className={`text-[11px] truncate ${active ? 'text-white/85' : 'opacity-70'}`}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.shortcut && (
                      <kbd className={`font-mono text-[10px] ${active ? 'text-white/85' : 'opacity-60'}`}>
                        {item.shortcut}
                      </kbd>
                    )}
                    {active && <CornerDownLeft className="h-3.5 w-3.5" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
