# PR Risk Scanner Design

## Assumptions

- The first release should score changed file paths only.
- The output should help reviewers prioritize attention, not block all risky changes.
- The CLI should work from git diff or an explicit file list.

## Approach

The scanner normalizes changed file paths, applies a small set of path-based risk rules, then caps the score at 100. Renderers turn the same report into text, JSON, or Markdown. The CLI can read changed files from git or from a provided list.

## Initial Rules

High-risk paths include workflows, migrations, infrastructure, and auth/security areas. Medium-risk paths include dependency manifests, lockfiles, and container files. Documentation-only changes produce a low-risk note.

## Verification

Vitest covers scoring behavior. CI runs tests, lint, TypeScript build, and a CLI smoke test.
