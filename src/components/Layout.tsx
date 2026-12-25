import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Gauge,
  GitBranch,
  Home,
  Info,
  Mail,
  Menu,
  Moon,
  Newspaper,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { TOOLS, getToolByPath } from '../data/tools';
import type { TabWidthOption, ToolCategory } from '../types/tools';
import { usePreferences } from '../contexts/PreferencesContext';
import { CommandPalette } from './CommandPalette';
import { AdBanner } from './AdBanner';
import { Footer } from './Footer';
import { ToolIcon } from './ToolIcon';

const RAIL_GROUPS: { label: string; category: ToolCategory }[] = [
  { label: 'DATA', category: 'formatters' },
  { label: 'DIFF', category: 'compare' },
  { label: 'TEST', category: 'testing' },
  { label: 'AUTH', category: 'encoding' },
  { label: 'TIME', category: 'utilities' },
  { label: 'SEC', category: 'security' },
  { label: 'MEDIA', category: 'media' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { prefs, toggleTheme, setTabWidth, setFontSize } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  const activeTool = getToolByPath(location.pathname);
  const isToolsSection = location.pathname.startsWith('/tools');

  const BENCH_NAV = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/compare', label: 'Compare', icon: Gauge, end: false },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, end: false },
    { to: '/tools', label: 'Tools', icon: Wrench, end: false },
    { to: '/guides', label: 'Guides', icon: BookOpen, end: false },
    { to: '/repos', label: 'Repo Explainers', icon: GitBranch, end: false },
    { to: '/errors', label: 'Errors', icon: AlertTriangle, end: false },
    { to: '/articles', label: 'Articles', icon: Newspaper, end: false },
    { to: '/newsletter', label: 'Newsletter', icon: Mail, end: false },
  ];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const matched = TOOLS.find((t) => t.shortcut === e.key);
        if (matched) {
          e.preventDefault();
          navigate(matched.path);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const renderRailContent = (isMobile = false) => (
    <div className="flex h-full flex-col items-center py-3 select-none">
      {/* Geometric Brand Emblem */}
      <NavLink
        to="/"
        onClick={() => setMobileNavOpen(false)}
        title="devBench Dashboard"
        className={`mb-5 flex items-center transition-opacity hover:opacity-95 ${
          isMobile ? 'w-full px-3.5 gap-2.5 justify-start' : 'justify-center'
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e52d27] to-[#b81b16] text-white shadow-sm">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3">
            <path d="M8 8l4 4-4 4M13 16h4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {isMobile && (
          <span className="text-base font-bold tracking-tight text-[#111827] dark:text-white">
            dev<span className="text-[#2AC984]">Bench</span>
          </span>
        )}
      </NavLink>

      {/* Primary Publication Navigation */}
      <div className="w-full px-2.5 mb-3 space-y-1.5">
        <div className="text-center text-[9px] font-semibold uppercase tracking-widest text-[#525866] dark:text-[#9CA3AF]">
          Bench
        </div>
        <nav className="space-y-1" aria-label="Section navigation">
          {BENCH_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center ${isMobile ? 'justify-start gap-3 px-3' : 'justify-center'} h-9 w-full rounded-lg transition-all ${
                    isActive
                      ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                      : 'text-[#8C95A6] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-[#7C8492] dark:hover:bg-[#1E2024] dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {isMobile && <span className="text-xs font-medium">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="w-8 h-px bg-[#E8ECF0] dark:bg-[#22252A] mb-3 shrink-0" aria-hidden="true" />

      {/* Contextual Rail Body: Full tool icons inside /tools, subtle editorial links elsewhere */}
      {isToolsSection || isMobile ? (
        <nav className="flex-1 w-full overflow-y-auto px-2.5 space-y-4" aria-label="Tool navigation">
          {RAIL_GROUPS.map((group) => {
            const items = TOOLS.filter((t) => t.category === group.category);
            return (
              <div key={group.category} className="space-y-1.5">
                <div className="text-center text-[9px] font-semibold uppercase tracking-widest text-[#525866] dark:text-[#9CA3AF]">
                  {group.label}
                </div>
                <div className="space-y-1">
                  {items.map((tool) => (
                    <NavLink
                      key={tool.id}
                      to={tool.path}
                      onClick={() => setMobileNavOpen(false)}
                      title={tool.shortcut ? `${tool.title} (Alt+${tool.shortcut})` : tool.title}
                      className={({ isActive }) =>
                        `flex items-center ${isMobile ? 'justify-start gap-3 px-3' : 'justify-center'} h-9 w-full rounded-lg transition-all ${
                          isActive
                            ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                            : 'text-[#8C95A6] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-[#7C8492] dark:hover:bg-[#1E2024] dark:hover:text-white'
                        }`
                      }
                    >
                      <ToolIcon id={tool.id} className="h-4 w-4 shrink-0" />
                      {isMobile && <span className="text-xs font-medium">{tool.shortTitle}</span>}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      ) : (
        <div className="flex-1 w-full px-2.5 flex flex-col items-center">
          <div className="space-y-1.5 w-full">
            <div className="text-center text-[9px] font-semibold uppercase tracking-widest text-[#525866] dark:text-[#9CA3AF]">
              Info
            </div>
            <NavLink
              to="/about"
              onClick={() => setMobileNavOpen(false)}
              title="About DevBench"
              className={({ isActive }) =>
                `flex items-center justify-center h-9 w-full rounded-lg transition-all ${
                  isActive
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'text-[#8C95A6] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-[#7C8492] dark:hover:bg-[#1E2024] dark:hover:text-white'
                }`
              }
            >
              <Info className="h-4 w-4 shrink-0" />
            </NavLink>
            <NavLink
              to="/methodology"
              onClick={() => setMobileNavOpen(false)}
              title="Benchmark Methodology"
              className={({ isActive }) =>
                `flex items-center justify-center h-9 w-full rounded-lg transition-all ${
                  isActive
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'text-[#8C95A6] hover:bg-[#F3F5F8] hover:text-[#111827] dark:text-[#7C8492] dark:hover:bg-[#1E2024] dark:hover:text-white'
                }`
              }
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" />
            </NavLink>
          </div>
        </div>
      )}

      {/* Privacy & Local-Only Status Indicator */}
      <NavLink
        to="/privacy"
        onClick={() => setMobileNavOpen(false)}
        className={({ isActive }) =>
          `mt-2 flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            isActive
              ? 'bg-emerald-gradient text-white shadow-emerald-glow'
              : 'text-[#2AC984] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2024]'
          }`
        }
        title="Privacy Policy · 100% Client-Side Payloads"
        aria-label="Privacy Policy"
      >
        <ShieldCheck className="h-4 w-4" />
      </NavLink>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F6F9] text-[#111827] dark:bg-[#0E1011] dark:text-white">
      {/* Desktop Icon Rail Sidebar */}
      <aside className="hidden lg:flex w-16 shrink-0 flex-col border-r border-[#E8ECF0] bg-white dark:border-[#22252A] dark:bg-[#151719]">
        {renderRailContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden bg-black/50 backdrop-blur-[2px]"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-56 bg-white dark:bg-[#151719] h-full border-r border-[#E8ECF0] dark:border-[#22252A] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-2.5 top-3 rounded-lg p-1 text-[#8C95A6] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2024]"
            >
              <X className="h-4 w-4" />
            </button>
            {renderRailContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Clean Dribbble-style Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 sm:gap-4 border-b border-[#E8ECF0] bg-white px-4 sm:px-6 dark:border-[#22252A] dark:bg-[#151719]">
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden rounded-lg p-1.5 text-[#8C95A6] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2024]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>

              <NavLink
                to="/"
                className="flex items-center gap-1.5 shrink-0 group"
                title="DevBench — Developer Tool Benchmarks & Free Tools"
              >
                <span className="text-[15px] sm:text-base font-bold tracking-tight text-[#111827] dark:text-white transition-colors">
                  dev<span className="text-[#2AC984]">Bench</span>
                </span>
              </NavLink>

              <nav
                aria-label="Primary navigation"
                className="hidden lg:flex items-center gap-0.5 pl-1 text-xs font-medium shrink-0"
              >
                {[
                  { to: '/compare', label: 'Compare' },
                  { to: '/leaderboard', label: 'Leaderboard' },
                  { to: '/tools', label: 'Tools' },
                  { to: '/guides', label: 'Guides' },
                  { to: '/repos', label: 'Repo Explainers' },
                  { to: '/errors', label: 'Errors' },
                  { to: '/articles', label: 'Articles' },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `whitespace-nowrap shrink-0 rounded-lg px-2 py-1.5 transition-colors ${
                        isActive
                          ? 'bg-[#2AC984]/10 text-[#10844D] dark:text-[#2AC984] font-semibold'
                          : 'text-[#6B7280] hover:bg-[#F7F8FA] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1C1E22] dark:hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search benchmarks, repos, tools"
                className="flex items-center gap-2 rounded-lg bg-[#F7F8FA] px-2.5 sm:px-3 py-2 text-xs text-[#4B5563] hover:text-[#111827] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-white transition-colors min-w-0 max-w-xs border border-transparent focus:border-[#2AC984]/40 shrink"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline flex-1 text-left truncate">Search...</span>
                <kbd className="hidden xl:inline-block rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#4B5563] shadow-sm dark:bg-[#151719] dark:text-[#9CA3AF] shrink-0">
                  ⌘K
                </kbd>
              </button>
            </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Active Context Badge */}
            <div className="hidden xl:flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#F7F8FA] px-3 py-1.5 text-xs dark:bg-[#1C1E22] shrink-0">
              <span className="h-2 w-2 rounded-full bg-[#2AC984] shrink-0" />
              <span className="font-medium text-[#111827] dark:text-white">
                {activeTool ? activeTool.shortTitle : 'Workbench'}
              </span>
              <span className="text-[#4B5563] dark:text-[#9CA3AF] font-mono text-[11px]">
                · Local
              </span>
            </div>

            {/* Editor Settings Popover */}
            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                onClick={() => setSettingsOpen((prev) => !prev)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#8C95A6] hover:text-[#111827] dark:bg-[#1C1E22] dark:text-[#7C8492] dark:hover:text-white transition-colors"
                title="Editor preferences"
                aria-label="Editor preferences"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>

              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E8ECF0] bg-white p-3.5 shadow-xl dark:border-[#24272C] dark:bg-[#181A1D] z-30 space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]">
                    Editor Settings
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs text-[#111827] dark:text-white">Tab Width</div>
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#101214]">
                      {([2, 4, 'tab'] as TabWidthOption[]).map((opt) => (
                        <button
                          key={String(opt)}
                          type="button"
                          onClick={() => setTabWidth(opt)}
                          className={`rounded-md px-2 py-1 text-[11px] font-mono transition-colors ${
                            prefs.tabWidth === opt
                              ? 'bg-emerald-gradient text-white font-medium shadow-sm'
                              : 'text-[#8C95A6] hover:text-[#111827] dark:hover:text-white'
                          }`}
                        >
                          {opt === 'tab' ? 'Tab' : `${opt} sp`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#111827] dark:text-white">
                      <span>Font Size</span>
                      <span className="font-mono text-[11px] text-[#2AC984]">
                        {prefs.fontSize}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={11}
                      max={18}
                      value={prefs.fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-full accent-[#2AC984]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Dribbble-style Pill Theme Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-14 items-center rounded-full bg-[#F7F8FA] p-1 border border-[#E8ECF0] dark:border-[#282B30] dark:bg-[#1C1E22] transition-colors"
              title={`Switch to ${prefs.theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label="Toggle color theme"
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm transition-transform dark:bg-[#2A2E35] ${
                  prefs.theme === 'dark' ? 'translate-x-6' : 'translate-x-0'
                }`}
              >
                {prefs.theme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5 text-[#2AC984]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#F7931A]" />
                )}
              </span>
            </button>
          </div>
        </header>

        {/* Main Scrollable Canvas */}
        <main className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex flex-col grow shrink-0">{children}</div>
          <AdBanner />
          <Footer />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
};
