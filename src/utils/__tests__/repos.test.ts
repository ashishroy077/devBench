import { describe, expect, it } from 'vitest';
import { EDITOR_PICK_REPOS, REPOS, getRepoBySlug } from '../../data/repos';
import { COMPARISONS } from '../../data/comparisons';
import { GUIDES } from '../../data/guides';
import { ERROR_FIXES } from '../../data/errors';
import { TOOLS } from '../../data/tools';

describe('REPOS data integrity', () => {
  const repoSlugs = new Set(REPOS.map((r) => r.slug));
  const compareSlugs = new Set(COMPARISONS.map((c) => c.slug));
  const guideSlugs = new Set(GUIDES.map((g) => g.slug));
  const errorSlugs = new Set(ERROR_FIXES.map((e) => e.slug));
  const toolPaths = new Set(TOOLS.map((t) => t.path));

  it('has 10 launch repos with unique lowercase hyphenated slugs', () => {
    expect(REPOS.length).toBe(10);
    expect(repoSlugs.size).toBe(REPOS.length);
    for (const repo of REPOS) {
      expect(repo.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(getRepoBySlug(repo.slug)?.repo).toBe(repo.repo);
    }
  });

  it('has 6 editor picks', () => {
    expect(EDITOR_PICK_REPOS.length).toBe(6);
  });

  it('gives every repo required fields and exactly 5 setup steps', () => {
    for (const repo of REPOS) {
      expect(repo.name.trim().length).toBeGreaterThan(0);
      expect(repo.repo.includes('/')).toBe(true);
      expect(repo.repoUrl.startsWith('https://github.com/')).toBe(true);
      expect(repo.docsUrl.startsWith('https://')).toBe(true);
      expect(repo.license.trim().length).toBeGreaterThan(0);
      expect(repo.categories.length).toBeGreaterThan(0);
      expect(repo.setupSteps.length).toBe(5);
      for (const step of repo.setupSteps) {
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(step.command.trim().length).toBeGreaterThan(0);
      }
      expect(repo.whoFor.length).toBeGreaterThan(0);
      expect(repo.whoNotFor.length).toBeGreaterThan(0);
      expect(repo.benefits.length).toBeGreaterThan(0);
      expect(repo.limits.length).toBeGreaterThan(0);
      expect(repo.faqs.length).toBeGreaterThan(0);
      expect(repo.workedExample.disclosure.trim().length).toBeGreaterThan(0);
    }
  });

  it('marks only live-verified repos as live', () => {
    const liveSlugs = REPOS.filter((r) => r.verified === 'live').map((r) => r.slug).sort();
    expect(liveSlugs).toEqual(['fd', 'jq', 'ripgrep']);
  });

  it('has only valid internal cross-links', () => {
    for (const repo of REPOS) {
      for (const slug of repo.relatedRepos) {
        expect(repoSlugs.has(slug), `${repo.slug} -> relatedRepos:${slug}`).toBe(true);
      }
      for (const slug of repo.relatedCompare) {
        expect(compareSlugs.has(slug), `${repo.slug} -> relatedCompare:${slug}`).toBe(true);
      }
      for (const slug of repo.relatedGuides) {
        expect(guideSlugs.has(slug), `${repo.slug} -> relatedGuides:${slug}`).toBe(true);
      }
      for (const slug of repo.relatedErrors) {
        expect(errorSlugs.has(slug), `${repo.slug} -> relatedErrors:${slug}`).toBe(true);
      }
      for (const path of repo.relatedTools) {
        expect(toolPaths.has(path), `${repo.slug} -> relatedTools:${path}`).toBe(true);
      }
      for (const alt of repo.alternatives) {
        if (alt.compareSlug) {
          expect(
            compareSlugs.has(alt.compareSlug),
            `${repo.slug} -> alternatives.compareSlug:${alt.compareSlug}`
          ).toBe(true);
        }
      }
    }
  });
});
