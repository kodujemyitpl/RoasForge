# Changelog

All notable changes to RoasForge are documented in this file.

## [0.2.0] — 2026-12-07

### Added
- Production HTTP client: pagination helpers, exponential backoff, `Retry-After`, typed `RoasForgeError` mapping
- AES-256-GCM encrypted local token vault + `resolveAccessToken` (env → vault)
- Structured logging (`pino`-compatible JSON logger)
- Adapter maturity model: `stable` / `beta` / `import_only` with pinned `apiVersion`
- CLI: `roasforge doctor`, `roasforge connect <platform>`, apply idempotency keys
- Contract fixtures for Microsoft/LinkedIn/Pinterest/Snap/X/Reddit/Amazon/Apple/YouTube and Tier-3 read platforms
- Property tests for profit math; e2e `demo → audit → plan → apply(dry-run) → rollback`
- Real store connectors: Magento 2, PrestaShop, BigCommerce, IdoSell, Allegro Orders (refunds/returns, shipping, fees, multi-currency)
- CodeQL workflow + Dependabot (npm + GitHub Actions)
- Core coverage thresholds ≥80% (statements/branches/functions/lines)

### Changed
- Former Tier-2 platforms upgraded to Beta Tier-1-quality clients (OAuth/auth, insights, guarded pause/enable/budget/bid)
- Tier-3 platforms with public/partner APIs: real read clients (no stubs)
- Ceneo + WP Ads: honest **Import-only** (no public API) with working CSV path
- README matrix statuses: Stable / Beta / Import-only (live-account verification explicit)
- Package version bump to `0.2.0` across the monorepo

### Fixed
- SQLite insight upsert uniqueness under NULL semantics
- CI workflow triggers for `cursor/**` branches; documented Actions billing lock (0-steps failure)

### Security
- Tokens never stored plaintext in the vault file
- No secrets in fixtures or docs

## [0.1.0] — 2026-12-07

### Added
- Monorepo: `@roasforge/core`, `@roasforge/adapters`, `@roasforge/stores`, `@roasforge/cli`, `@roasforge/mcp-server`, `@roasforge/dashboard`
- Profit engine: POAS, MER, contribution margin, break-even ROAS, multi-currency helpers, attribution reconciliation
- Audit: wasted spend, below break-even, budget pacing, anomalies, creative fatigue, cross-channel reallocation
- YAML guardrails with dry-run default, explicit `--approve`, audit log, rollback tokens
- Tier 1 adapters (read + guarded write): Google Ads, Meta Ads (Facebook/Instagram), TikTok Ads
- Tier 2 read-only adapters: Microsoft Advertising, LinkedIn, Pinterest, Snapchat, X/Twitter, Reddit, Amazon Ads, Apple Search Ads, YouTube
- Tier 3 stubs + CSV path for niche networks
- Generic CSV/Sheets adapter for any channel
- Store connectors: WooCommerce, Shopify, Shoper (+ CSV); stubs for Magento, PrestaShop, BigCommerce, IdoSell, Allegro orders
- CLI: `roasforge demo|audit|plan|apply|rollback|platforms`
- MCP server for Claude Desktop / Cursor
- Local dashboard with synthetic multi-channel demo
- Docker + docker-compose, GitHub Actions CI
- Docs per platform (GitHub SEO), CONTRIBUTING, SECURITY, CODE_OF_CONDUCT

[0.2.0]: https://github.com/kodujemyitpl/RoasForge/releases/tag/v0.2.0
[0.1.0]: https://github.com/kodujemyitpl/RoasForge/releases/tag/v0.1.0
