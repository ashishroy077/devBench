import { describe, expect, it } from 'vitest';
import {
  WEEKLY_ROTATION,
  formatWeekDate,
  getActiveFeaturedCheatSheet,
  getActiveRepoOfTheWeek,
  getRepoWeekStatus,
  getSortedArchive,
  isPickStale,
  type WeeklyRotationData,
} from '../weeklyRotation';
import { getRepoBySlug } from '../../data/repos';
import { GUIDES, getGuideBySlug } from '../../data/guides';

describe('weeklyRotation', () => {
  it('resolves valid launch picks and respects pairing rule', () => {
    const now = new Date('2026-12-28T12:00:00+05:30');
    const repoPick = getActiveRepoOfTheWeek(WEEKLY_ROTATION, now);
    const sheetPick = getActiveFeaturedCheatSheet(WEEKLY_ROTATION, now);

    expect(repoPick).not.toBeNull();
    expect(repoPick!.pick.slug).toBe('reverse-api-engineer');
    expect(repoPick!.isStale).toBe(false);
    expect(repoPick!.eyebrow).toBe('REPO OF THE WEEK · WEEK OF 28 DEC 2026');

    expect(sheetPick).not.toBeNull();
    expect(sheetPick!.sheet.slug).toBe('docker-cheat-sheet');
    expect(sheetPick!.isStale).toBe(false);
    expect(sheetPick!.eyebrow).toBe('FEATURED CHEAT-SHEET · THIS WEEK');
    expect(sheetPick!.sheet.sampleCommands.length).toBe(3);

    // Pairing rule: different tool from Repo of the Week
    expect(sheetPick!.sheet.slug.startsWith(repoPick!.pick.slug)).toBe(false);
  });

  it('references only valid repos and all 11 cheat-sheets in cycle', () => {
    for (const slug of WEEKLY_ROTATION.queue) {
      expect(getRepoBySlug(slug), `queue slug ${slug}`).toBeDefined();
    }
    for (const entry of WEEKLY_ROTATION.archive) {
      expect(getRepoBySlug(entry.slug), `archive slug ${entry.slug}`).toBeDefined();
    }
    expect(WEEKLY_ROTATION.cheatSheetCycle.length).toBe(GUIDES.length);
    for (const slug of WEEKLY_ROTATION.cheatSheetCycle) {
      expect(getGuideBySlug(`${slug}-cheat-sheet`), `cycle guide ${slug}`).toBeDefined();
    }
  });

  it('relabels to Spotlight when stale (>= 8 days IST)', () => {
    expect(isPickStale('2026-12-22', new Date('2026-12-29T23:59:59+05:30'))).toBe(false);
    expect(isPickStale('2026-12-22', new Date('2026-12-30T00:00:00+05:30'))).toBe(true);

    const late = new Date('2027-01-05T09:00:00+05:30');
    const repoPick = getActiveRepoOfTheWeek(WEEKLY_ROTATION, late);
    const sheetPick = getActiveFeaturedCheatSheet(WEEKLY_ROTATION, late);

    expect(repoPick?.eyebrow).toBe('REPO SPOTLIGHT');
    expect(repoPick?.isStale).toBe(true);
    expect(sheetPick?.eyebrow).toBe('CHEAT-SHEET SPOTLIGHT');
    expect(sheetPick?.isStale).toBe(true);
  });

  it('hides modules cleanly when data is missing or invalid', () => {
    const empty: WeeklyRotationData = {
      repoOfTheWeek: null,
      queue: [],
      archive: [],
      featuredCheatSheet: null,
      cheatSheetCycle: [],
      cheatSheetOverrides: {},
    };
    expect(getActiveRepoOfTheWeek(empty)).toBeNull();
    expect(getActiveFeaturedCheatSheet(empty)).toBeNull();

    const broken: WeeklyRotationData = {
      ...empty,
      repoOfTheWeek: {
        slug: 'nonexistent-repo',
        weekOf: '2026-12-22',
        hook: 'x',
        whyThisWeek: 'y',
        category: 'Git',
        licence: 'MIT',
        replaces: 'git',
        honesty: 'docs-based',
      },
    };
    expect(getActiveRepoOfTheWeek(broken)).toBeNull();
  });

  it('applies manual dated cheat-sheet overrides', () => {
    const overridden: WeeklyRotationData = {
      ...WEEKLY_ROTATION,
      cheatSheetOverrides: {
        '2026-12-28': {
          slug: 'regex',
          teaser: 'Containers, Compose and cleanup.',
          sampleCommands: ['docker ps'],
        },
      },
    };
    const active = getActiveFeaturedCheatSheet(overridden, new Date('2026-12-28T12:00:00+05:30'));
    expect(active?.sheet.slug).toBe('regex-cheat-sheet');
    expect(active?.sheet.teaser).toBe('Containers, Compose and cleanup.');
  });

  it('returns active and historical week status for repo detail page', () => {
    const activeNow = getRepoWeekStatus('reverse-api-engineer', WEEKLY_ROTATION, new Date('2026-12-28T12:00:00+05:30'));
    expect(activeNow?.isCurrent).toBe(true);
    expect(formatWeekDate(activeNow!.weekOf)).toBe('28 Dec 2026');

    const later = getRepoWeekStatus('uv', WEEKLY_ROTATION, new Date('2027-01-10T12:00:00+05:30'));
    expect(later?.isCurrent).toBe(false);
    expect(getSortedArchive(WEEKLY_ROTATION).length).toBeGreaterThanOrEqual(1);
    expect(getRepoWeekStatus('bat', WEEKLY_ROTATION)).toBeNull();
  });
});
