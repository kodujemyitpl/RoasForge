# Contributing to RoasForge

Thanks for helping merchants optimize **Google Ads, Meta Ads, TikTok Ads, Microsoft Ads**, and every niche channel for **store profit (POAS)** — not vanity ROAS.

## Development setup

```bash
git clone https://github.com/kodujemyitpl/RoasForge.git
cd RoasForge
pnpm install
pnpm test
pnpm demo
```

Requirements: Node 20+, pnpm 9+.

## Add a new ad platform in 30 minutes

1. Copy `packages/adapters/src/_template` → `packages/adapters/src/<your-platform>`
2. Pick a `PlatformId` (add it to `packages/core/src/schema/common.ts` if new)
3. Implement `AdPlatformAdapter`:
   - `auth`, `listAccounts`, `fetchCampaigns`, `fetchAdSets`, `fetchAds`
   - `fetchInsights` (daily) → normalize to `InsightRow`
   - `proposeChange` / `applyChange` / `rollback` (writes optional; dry-run default)
4. Add a fixture under `packages/adapters/src/fixtures/` + vitest case
5. Register in `packages/adapters/src/registry.ts` (`ADAPTER_META` + factory)
6. Add `packages/adapters/src/<your-platform>/README.md`
7. Add `docs/platforms/<your-platform>.md` titled e.g. **“\<Platform\> Ads optimization with RoasForge”**
8. Update the Supported platforms matrix in `README.md`
9. Open a PR — use label `good first issue` ideas from Tier 3 READMEs

### Rules

- **MIT only** — never copy GPL/AGPL/BSL or unlicensed code
- No secrets, API keys, or real customer data in commits
- Writes must go through guardrails; never auto-apply
- Prefer official REST/Graph docs over scraping

## Package map

| Package | Role |
|---|---|
| `@roasforge/core` | Schema, profit math, audit, guardrails, SQLite |
| `@roasforge/adapters` | Ad platform plugins |
| `@roasforge/stores` | WooCommerce / Shopify / Shoper / CSV |
| `@roasforge/cli` | `roasforge` CLI |
| `@roasforge/mcp-server` | MCP for Claude / Cursor |
| `@roasforge/dashboard` | Local web UI |

## Tests

```bash
pnpm test
pnpm typecheck
pnpm lint
```

## Commit style

Clear, imperative subjects: `feat(adapters): add Taboola insights client`.
