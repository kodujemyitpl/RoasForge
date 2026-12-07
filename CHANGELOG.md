# Changelog

All notable changes to RoasForge are documented in this file.

## [0.1.0] — 2026-12-07

### Added
- Monorepo: `@roasforge/core`, `@roasforge/adapters`, `@roasforge/stores`, `@roasforge/cli`, `@roasforge/mcp-server`, `@roasforge/dashboard`
- Profit engine: POAS, MER, contribution margin, break-even ROAS, multi-currency helpers, attribution reconciliation
- Audit: wasted spend, below break-even, budget pacing, anomalies, creative fatigue, cross-channel reallocation
- YAML guardrails with dry-run default, explicit `--approve`, audit log, rollback tokens
- Tier 1 adapters (read + guarded write): Google Ads, Meta Ads (Facebook/Instagram), TikTok Ads
- Tier 2 read-only adapters: Microsoft Advertising, LinkedIn, Pinterest, Snapchat, X/Twitter, Reddit, Amazon Ads, Apple Search Ads, YouTube
- Tier 3 stubs + CSV path for 20 niche networks (Taboola, Outbrain, Criteo, Allegro Ads, …)
- Generic CSV/Sheets adapter for any channel
- Store connectors: WooCommerce, Shopify, Shoper (+ CSV); stubs for Magento, PrestaShop, BigCommerce, IdoSell, Allegro orders
- CLI: `roasforge demo|audit|plan|apply|rollback|platforms`
- MCP server for Claude Desktop / Cursor
- Local dashboard with synthetic multi-channel demo
- Docker + docker-compose, GitHub Actions CI
- Docs per platform (GitHub SEO), CONTRIBUTING, SECURITY, CODE_OF_CONDUCT

[0.1.0]: https://github.com/kodujemyitpl/RoasForge/releases/tag/v0.1.0
