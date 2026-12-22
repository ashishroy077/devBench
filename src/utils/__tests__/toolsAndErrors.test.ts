import { describe, expect, it } from 'vitest';
import { formatUuid, generateUuidBatch, generateUuidV4, generateUuidV7, validateUuid } from '../uuidUtils';
import { generateDockerCompose, generateGitignore, generateNginxConfig } from '../configGenerators';
import { ERROR_FIXES } from '../../data/errors';
import { getComparisonBySlug } from '../../data/comparisons';
import { getGuideBySlug } from '../../data/guides';
import { TOOLS } from '../../data/tools';

describe('uuidUtils', () => {
  it('generates valid v4 and v7 UUIDs', () => {
    const v4 = generateUuidV4();
    const v7 = generateUuidV7(1700000000000);
    expect(validateUuid(v4).valid).toBe(true);
    expect(validateUuid(v4).version).toBe('Version 4');
    expect(validateUuid(v7).valid).toBe(true);
    expect(validateUuid(v7).version).toBe('Version 7');
  });

  it('formats uppercase, no hyphens, and braces', () => {
    const sample = '550e8400-e29b-41d4-a716-446655440000';
    expect(formatUuid(sample, { uppercase: true, hyphens: false, braces: true })).toBe(
      '{550E8400E29B41D4A716446655440000}'
    );
    expect(generateUuidBatch('v4', 5, { uppercase: false, hyphens: true, braces: false })).toHaveLength(5);
  });

  it('rejects malformed UUID strings', () => {
    expect(validateUuid('not-a-uuid').valid).toBe(false);
    expect(validateUuid('').valid).toBe(false);
  });
});

describe('configGenerators', () => {
  it('generates .gitignore from presets', () => {
    const out = generateGitignore(['env', 'node']);
    expect(out).toContain('.env');
    expect(out).toContain('node_modules/');
  });

  it('generates docker-compose with postgres volume and redis', () => {
    const out = generateDockerCompose({
      appName: 'api',
      hostPort: '8080',
      containerPort: '3000',
      db: 'postgres',
      redis: true,
      envFile: true,
    });
    expect(out).toContain('postgres:16-alpine');
    expect(out).toContain('redis:7-alpine');
    expect(out).toContain('db-data:');
    expect(out).toContain('env_file:');
  });

  it('generates nginx SPA and proxy configs', () => {
    const spa = generateNginxConfig({
      mode: 'spa',
      domain: 'devbench.cv',
      upstreamPort: '3000',
      targetUrl: '',
      rootPath: '/var/www/dist',
      gzip: true,
      securityHeaders: true,
    });
    expect(spa).toContain('try_files $uri $uri/ /index.html;');
    expect(spa).toContain('gzip on;');

    const proxy = generateNginxConfig({
      mode: 'proxy',
      domain: 'api.devbench.cv',
      upstreamPort: '8000',
      targetUrl: '',
      rootPath: '',
      gzip: false,
      securityHeaders: false,
    });
    expect(proxy).toContain('proxy_pass http://127.0.0.1:8000;');
  });
});

describe('error fixes data integrity', () => {
  it('has valid internal links for all error fix pages', () => {
    const toolPaths = new Set(TOOLS.map((t) => t.path));
    for (const err of ERROR_FIXES) {
      for (const c of err.relatedComparisons) expect(getComparisonBySlug(c)).toBeDefined();
      for (const g of err.relatedGuides) expect(getGuideBySlug(g)).toBeDefined();
      if (err.relatedToolPath) expect(toolPaths.has(err.relatedToolPath)).toBe(true);
    }
  });
});
