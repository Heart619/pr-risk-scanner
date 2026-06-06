import { describe, expect, test } from 'vitest';
import { run } from '../src/cli';

describe('run', () => {
  test('reads hyphenated GitHub Action fail-on input', () => {
    const originalWrite = process.stdout.write;
    let output = '';
    process.stdout.write = ((chunk: string | Uint8Array) => {
      output += chunk.toString();
      return true;
    }) as typeof process.stdout.write;

    try {
      const exitCode = run([], {
        INPUT_FILES: '.github/workflows/ci.yml',
        'INPUT_FAIL-ON': 'none',
        INPUT_FORMAT: 'json'
      });

      expect(exitCode).toBe(0);
      expect(JSON.parse(output)).toMatchObject({
        summary: {
          riskLevel: 'high'
        }
      });
    } finally {
      process.stdout.write = originalWrite;
    }
  });
});
