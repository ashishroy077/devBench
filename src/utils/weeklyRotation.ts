import rotationData from '../data/weeklyRotation.json';
import { getRepoBySlug } from '../data/repos';
import { getGuideBySlug } from '../data/guides';
import type { GuideEntry, RepoEntry } from '../types/content';

export interface RepoOfTheWeekPick {
  slug: string;
  weekOf: string;
  hook: string;
  whyThisWeek: string;
  category: string;
  licence: string;
  replaces: string;
  honesty: 'live' | 'docs-based';
  sponsored?: string;
}

export interface RepoArchiveEntry {
  slug: string;
  weekOf: string;
  whyThisWeek: string;
  category: string;
  licence: string;
  replaces: string;
  honesty: 'live' | 'docs-based';
  correctionNote?: string;
  sponsored?: string;
}

export interface FeaturedCheatSheetPick {
  slug: string;
  weekOf: string;
  teaser: string;
  sampleCommands: string[];
}

export interface WeeklyRotationData {
  repoOfTheWeek: RepoOfTheWeekPick | null;
  queue: string[];
  archive: RepoArchiveEntry[];
  featuredCheatSheet: FeaturedCheatSheetPick | null;
  cheatSheetCycle: string[];
  cheatSheetOverrides: Record<string, { slug: string; teaser?: string; sampleCommands?: string[] }>;
}

export const WEEKLY_ROTATION: WeeklyRotationData = rotationData as WeeklyRotationData;

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const STALE_AFTER_DAYS = 8; // Monday 00:00 IST -> next Tuesday 00:00 IST (8 days)

/**
 * Parses a YYYY-MM-DD date as midnight IST (+05:30).
 */
export function parseWeekStartIst(isoDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const parsed = new Date(`${isoDate}T00:00:00+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatWeekDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, monthStr, dayStr] = match;
  const monthIdx = Number(monthStr) - 1;
  const month = MONTHS_SHORT[monthIdx] ?? monthStr;
  return `${Number(dayStr)} ${month} ${year}`;
}

export function isPickStale(weekOf: string, now: Date = new Date()): boolean {
  const start = parseWeekStartIst(weekOf);
  if (!start) return true;
  return now.getTime() - start.getTime() >= STALE_AFTER_DAYS * MS_PER_DAY;
}

export function getHonestyLabel(honesty: 'live' | 'docs-based'): string {
  return honesty === 'live' ? 'Tested on our machine' : 'Docs-based — hands-on test pending';
}

export interface ActiveRepoOfTheWeek {
  pick: RepoOfTheWeekPick;
  repo: RepoEntry;
  isStale: boolean;
  eyebrow: string;
}

export function getActiveRepoOfTheWeek(
  data: WeeklyRotationData = WEEKLY_ROTATION,
  now: Date = new Date()
): ActiveRepoOfTheWeek | null {
  const pick = data.repoOfTheWeek;
  if (!pick || !pick.slug || !pick.hook || !pick.weekOf) return null;
  const repo = getRepoBySlug(pick.slug);
  if (!repo) return null;
  const stale = isPickStale(pick.weekOf, now);
  return {
    pick,
    repo,
    isStale: stale,
    eyebrow: stale
      ? 'REPO SPOTLIGHT'
      : `REPO OF THE WEEK · WEEK OF ${formatWeekDate(pick.weekOf).toUpperCase()}`,
  };
}

export interface ActiveFeaturedCheatSheet {
  sheet: FeaturedCheatSheetPick;
  guide: GuideEntry;
  isStale: boolean;
  eyebrow: string;
}

export function getActiveFeaturedCheatSheet(
  data: WeeklyRotationData = WEEKLY_ROTATION,
  now: Date = new Date()
): ActiveFeaturedCheatSheet | null {
  const base = data.featuredCheatSheet;
  if (!base || !base.slug || !base.weekOf) return null;

  const override = data.cheatSheetOverrides?.[base.weekOf];
  const effective: FeaturedCheatSheetPick = override
    ? {
        slug: override.slug,
        weekOf: base.weekOf,
        teaser: override.teaser ?? base.teaser,
        sampleCommands: override.sampleCommands ?? base.sampleCommands,
      }
    : base;

  const guideSlug = effective.slug.endsWith('-cheat-sheet')
    ? effective.slug
    : `${effective.slug}-cheat-sheet`;
  const guide = getGuideBySlug(guideSlug);
  if (!guide) return null;

  const stale = isPickStale(effective.weekOf, now);
  return {
    sheet: { ...effective, slug: guideSlug },
    guide,
    isStale: stale,
    eyebrow: stale ? 'CHEAT-SHEET SPOTLIGHT' : 'FEATURED CHEAT-SHEET · THIS WEEK',
  };
}

export interface RepoWeekStatus {
  isCurrent: boolean;
  weekOf: string;
  whyThisWeek: string;
}

export function getRepoWeekStatus(
  slug: string,
  data: WeeklyRotationData = WEEKLY_ROTATION,
  now: Date = new Date()
): RepoWeekStatus | null {
  const current = data.repoOfTheWeek;
  if (current && current.slug === slug && !isPickStale(current.weekOf, now)) {
    return {
      isCurrent: true,
      weekOf: current.weekOf,
      whyThisWeek: current.whyThisWeek,
    };
  }
  const past = [...data.archive]
    .filter((entry) => entry.slug === slug)
    .sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
  if (!past) return null;
  return {
    isCurrent: false,
    weekOf: past.weekOf,
    whyThisWeek: past.whyThisWeek,
  };
}

export function getSortedArchive(data: WeeklyRotationData = WEEKLY_ROTATION): RepoArchiveEntry[] {
  return [...data.archive].sort((a, b) => b.weekOf.localeCompare(a.weekOf));
}
