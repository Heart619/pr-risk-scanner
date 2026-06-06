import { execFileSync } from 'node:child_process';

export function getChangedFiles(rootDir: string, base: string, head: string): string[] {
  const range = `${base}...${head}`;
  const output = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMRT', range], {
    cwd: rootDir,
    encoding: 'utf8'
  });

  return output.split(/\r?\n/).filter(Boolean);
}
