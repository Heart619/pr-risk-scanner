# PR Risk Scanner

[![CI](https://github.com/Heart619/pr-risk-scanner/actions/workflows/ci.yml/badge.svg)](https://github.com/Heart619/pr-risk-scanner/actions/workflows/ci.yml)
[![Dogfood](https://github.com/Heart619/pr-risk-scanner/actions/workflows/dogfood.yml/badge.svg)](https://github.com/Heart619/pr-risk-scanner/actions/workflows/dogfood.yml)
[![Release](https://img.shields.io/github/v/release/Heart619/pr-risk-scanner)](https://github.com/Heart619/pr-risk-scanner/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Lightweight PR changed-file risk scoring for maintainers. It turns a list of changed file paths into a small review signal so risky pull requests get extra attention.

The scanner does not inspect file contents and does not call external services.

## Install

```sh
npm install --save-dev pr-risk-scanner
```

## CLI

Scan a git diff:

```sh
npx pr-risk-scanner . --base origin/main --head HEAD
npx pr-risk-scanner . --base origin/main --head HEAD --format markdown
```

Scan an explicit file list:

```sh
npx pr-risk-scanner --files ".github/workflows/ci.yml,package-lock.json" --format json
npx pr-risk-scanner --files "billing/pricing.ts" --config pr-risk-scanner.config.json
```

For local development:

```sh
npm run check
node dist/cli.js --files "README.md,docs/roadmap.md" --format markdown --fail-on none
```

## GitHub Action

```yaml
name: PR risk

on:
  pull_request:

permissions:
  contents: read

jobs:
  risk:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: Heart619/pr-risk-scanner@v0.1.1
        with:
          base: ${{ github.event.pull_request.base.sha }}
          head: ${{ github.sha }}
          format: markdown
          fail-on: high
```

## Risk Rules

High-risk findings:

- GitHub workflow changes under `.github/workflows/`.
- Database migrations under `migrations/`.
- Infrastructure paths such as `infra/`, `terraform/`, `k8s/`, and `helm/`.
- Auth or security paths.

Medium-risk findings:

- Dependency manifests such as `package.json`, `pyproject.toml`, `go.mod`, and `Cargo.toml`.
- Lockfiles such as `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, and `poetry.lock`.
- Container files such as `Dockerfile` and Docker Compose files.

Low-risk findings:

- Documentation-only changes.

## Config

Create `pr-risk-scanner.config.json` to tune repository-specific paths:

```json
{
  "highRiskPrefixes": [
    "billing/"
  ],
  "ignorePrefixes": [
    "docs/generated/"
  ]
}
```

## Exit Behavior

`--fail-on high` is the default. Use `--fail-on medium` for stricter repositories or `--fail-on none` while introducing the scanner.

## Development

```sh
npm install
npm test
npm run lint
npm run build
```

Planned work is tracked in [docs/roadmap.md](docs/roadmap.md).
