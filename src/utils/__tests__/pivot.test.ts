import { describe, expect, it } from 'vitest';
import { COMPARISONS, getComparisonBySlug } from '../../data/comparisons';
import { GUIDES, getGuideBySlug } from '../../data/guides';
import { TOOLS } from '../../data/tools';
import { SITE } from '../../data/site';

describe('pivot content integrity', () => {
  it('has unique lowercase hyphenated comparison slugs', () => {
    const slugs = COMPARISONS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('has valid related comparison, guide, and tool references', () => {
    const toolPaths = new Set(TOOLS.map((t) => t.path));
    for (const comp of COMPARISONS) {
      for (const rel of comp.relatedComparisons) {
        expect(getComparisonBySlug(rel)).toBeDefined();
      }
      if (comp.relatedGuideSlug) {
        expect(getGuideBySlug(comp.relatedGuideSlug)).toBeDefined();
      }
      if (comp.relatedToolPath) {
        expect(toolPaths.has(comp.relatedToolPath)).toBe(true);
      }
    }
  });

  it('has valid guide references and canonical tool paths under /tools/', () => {
    for (const tool of TOOLS) {
      expect(tool.path.startsWith('/tools/')).toBe(true);
    }
    for (const guide of GUIDES) {
      expect(guide.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      for (const rel of guide.relatedComparisons) {
        expect(getComparisonBySlug(rel)).toBeDefined();
      }
      if (guide.relatedToolPath) {
        expect(TOOLS.some((t) => t.path === guide.relatedToolPath)).toBe(true);
      }
    }
  });

  it('keeps the explicit disambiguation disclaimer non-empty', () => {
    expect(SITE.disambiguation).toContain('Not affiliated with Microsoft');
    expect(SITE.disambiguation).toContain('open-compass DevBench');
  });

  it('does not contain fabricated timing values on unbenchmarked pages', () => {
    for (const comp of COMPARISONS) {
      if (comp.benchmarkStatus === 'pending') {
        for (const row of comp.benchmarks) {
          expect(row.toolATime).toBe('Pending real run');
          expect(row.command.length).toBeGreaterThan(0);
        }
      }
      if (comp.benchmarkStatus === 'editorial') {
        for (const row of comp.benchmarks) {
          expect(row.toolATime).toBe('Not benchmarked — see methodology');
          expect(row.command.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
