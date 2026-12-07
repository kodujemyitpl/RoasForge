# CI

## Workflows
- `.github/workflows/ci.yml` — install, build, lint, typecheck, test, demo smoke (`ubuntu-latest`)
- `.github/workflows/codeql.yml` — CodeQL for `javascript-typescript`
- `.github/dependabot.yml` — weekly npm + GitHub Actions updates

## 0-steps / no runner

If a workflow run shows **0 steps** or never starts checkout, the YAML is not the problem: GitHub is refusing to allocate a runner. On this repository that has meant **account locked due to a billing issue**. Clear billing under GitHub Settings, then use **Re-run all jobs**.

Local equivalent (must stay green before push):

```bash
pnpm install
pnpm build && pnpm lint && pnpm -r run typecheck && pnpm test && pnpm test:coverage && pnpm demo
```
