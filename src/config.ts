import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ScannerConfig } from './types';

export function readConfig(rootDir: string, configPath?: string): ScannerConfig {
  const resolvedPath = resolve(rootDir, configPath ?? 'pr-risk-scanner.config.json');
  if (!existsSync(resolvedPath)) {
    return emptyConfig();
  }

  const parsed = JSON.parse(readFileSync(resolvedPath, 'utf8')) as Partial<ScannerConfig>;
  return {
    highRiskPrefixes: stringArray(parsed.highRiskPrefixes),
    ignorePrefixes: stringArray(parsed.ignorePrefixes)
  };
}

export function emptyConfig(): ScannerConfig {
  return {
    highRiskPrefixes: [],
    ignorePrefixes: []
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}
