# Architecture

RoasForge is a TypeScript pnpm monorepo.

## Data flow

1. **Adapters** pull campaigns + daily insights from Google Ads, Meta Ads, TikTok Ads, etc., into a common `InsightRow` schema.
2. **Store connectors** pull orders + COGS from WooCommerce / Shopify / Shoper / CSV.
3. **Profit engine** computes POAS, MER, contribution margin, break-even ROAS, and attribution gaps.
4. **Audit** emits findings (wasted spend, below break-even, anomalies, creative fatigue, reallocation).
5. **Guardrails** filter proposals; CLI/MCP/dashboard only apply after explicit approval.

## Plugin interface

See `AdPlatformAdapter` in `@roasforge/core` — auth, listAccounts, fetchCampaigns/adsets/ads, fetchInsights, proposeChange, applyChange, rollback.
