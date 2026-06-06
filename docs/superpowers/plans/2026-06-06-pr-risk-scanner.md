# PR Risk Scanner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a changed-file PR risk scanner with CLI, Action metadata, tests, and docs.

**Architecture:** Path normalization feeds focused risk rules. Scores are capped at 100 and rendered as text, JSON, or Markdown. The CLI supports git diff and explicit file list modes.

**Tech Stack:** TypeScript, Node.js, Vitest, ESLint, GitHub Actions.

---

### Task 1: Risk Scanner

**Files:**
- Create: `src/scanner.ts`
- Create: `src/index.ts`
- Test: `tests/scanner.test.ts`

- [x] Write failing tests for high-risk, medium-risk, and docs-only changes.
- [x] Implement path rules and score calculation.
- [x] Run `npm test`.

### Task 2: CLI And Reports

**Files:**
- Create: `src/git.ts`
- Create: `src/cli.ts`
- Create: `src/reporters.ts`

- [x] Add git diff changed-file discovery.
- [x] Add text, JSON, and Markdown renderers.
- [x] Run `npm run build`.

### Task 3: Maintainer Surface

**Files:**
- Create: `README.md`
- Create: `action.yml`
- Create: `.github/workflows/ci.yml`
- Create: `.github/ISSUE_TEMPLATE/*`
- Create: `.github/pull_request_template.md`

- [x] Document scoring, usage, and non-goals.
- [x] Add CI and GitHub Action metadata.
- [x] Run `npm run check`.
