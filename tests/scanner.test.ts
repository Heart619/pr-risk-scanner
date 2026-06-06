import { describe, expect, test } from 'vitest';
import { scanChangedFiles } from '../src/index';

describe('scanChangedFiles', () => {
  test('marks workflow and migration changes as high risk', () => {
    const report = scanChangedFiles({
      files: ['.github/workflows/deploy.yml', 'migrations/20260606_add_users.sql']
    });

    expect(report.summary.riskLevel).toBe('high');
    expect(report.summary.score).toBe(100);
    expect(report.findings.map((finding) => finding.ruleId)).toEqual([
      'workflow-change',
      'migration-change'
    ]);
  });

  test('marks lockfile and package manifest changes as medium risk', () => {
    const report = scanChangedFiles({
      files: ['package.json', 'package-lock.json']
    });

    expect(report.summary.riskLevel).toBe('medium');
    expect(report.summary.score).toBe(40);
    expect(report.findings.map((finding) => finding.ruleId).sort()).toEqual([
      'dependency-manifest-change',
      'lockfile-change'
    ]);
  });

  test('marks docs-only changes as low risk with a review note', () => {
    const report = scanChangedFiles({
      files: ['README.md', 'docs/usage.md']
    });

    expect(report.summary).toEqual({
      fileCount: 2,
      score: 5,
      riskLevel: 'low'
    });
    expect(report.findings).toMatchObject([
      {
        ruleId: 'docs-only-change',
        severity: 'low'
      }
    ]);
  });

  test('applies configured high-risk and ignored path prefixes', () => {
    const report = scanChangedFiles({
      files: ['billing/pricing.ts', 'docs/generated/api.md'],
      config: {
        highRiskPrefixes: ['billing/'],
        ignorePrefixes: ['docs/generated/']
      }
    });

    expect(report.summary).toEqual({
      fileCount: 1,
      score: 50,
      riskLevel: 'high'
    });
    expect(report.findings).toMatchObject([
      {
        ruleId: 'configured-high-risk-path',
        severity: 'high',
        filePath: 'billing/pricing.ts'
      }
    ]);
  });
});
