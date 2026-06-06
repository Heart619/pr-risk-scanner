# Changelog

## 0.1.2 - 2026-06-07

- Read hyphenated GitHub Action `fail-on` input environment variables correctly.

## 0.1.1 - 2026-06-07

- Quote Action metadata descriptions so GitHub can parse the manifest.
- Add project badges and a self-dogfooding workflow.

## 0.1.0 - 2026-06-06

- Add config-based high-risk and ignored path prefixes.
- Add changed-file risk scoring.
- Add high-risk rules for workflows, migrations, infrastructure, and auth/security paths.
- Add medium-risk rules for dependency, lockfile, and container changes.
- Add docs-only low-risk detection.
- Add text, JSON, and Markdown report formats.
- Add CLI and GitHub Action entrypoints.
