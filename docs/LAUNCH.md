# RoasForge launch checklist (v0.2.0)

## Optimized GitHub repository description (≤350 chars)

```
Open-source ad automation for Google Ads, Meta Ads, TikTok Ads, Bing/Microsoft Ads & 30+ channels — optimize for store profit (POAS/MER), not vanity ROAS. WooCommerce, Shopify, Shoper, Magento+. MCP + CLI + guardrails. Never auto-applies.
```

## Exactly 20 recommended topics

Set these in **Settings → General → Topics**:

1. `google-ads`
2. `facebook-ads`
3. `meta-ads`
4. `instagram-ads`
5. `tiktok-ads`
6. `bing-ads`
7. `microsoft-ads`
8. `linkedin-ads`
9. `amazon-ads`
10. `ppc`
11. `ad-automation`
12. `marketing-automation`
13. `poas`
14. `roas`
15. `mcp-server`
16. `ai-agent`
17. `ecommerce`
18. `shopify`
19. `woocommerce`
20. `typescript`

## Release notes — v0.2.0

**RoasForge v0.2.0** raises every former stub/Tier-2 path to production-shaped clients or honest Import-only status.

### Highlights
- Microsoft Advertising, LinkedIn, Pinterest, Snapchat, X Ads, Reddit, Amazon Ads (SP/SB/SD), Apple Search Ads, YouTube: OAuth/auth, pagination, backoff/retry, daily insights, guarded writes; API versions pinned in code + docs
- Tier-3 public/partner APIs: real read clients (Taboola, Outbrain, Criteo, Yandex, Baidu, Naver, Spotify, Allegro, Mercado Libre, Etsy, eBay, TTD, AdRoll, Merchant Center, Quora, Shopee, Lazada, …)
- Ceneo + WP Ads: **Import-only** (no public API) — CSV path works; we do not pretend
- Magento 2, PrestaShop, BigCommerce, IdoSell, Allegro Orders: real connectors (refunds/returns, shipping, fees, multi-currency)
- `roasforge doctor` + `roasforge connect <platform>`; encrypted token vault; idempotent apply
- Contract + property + e2e tests; core coverage ≥80%; CodeQL + Dependabot

### Safety
Dry-run by default. Never auto-applies. Writes require `--approve`.

### Tag
`v0.2.0` on `main` / this PR branch.

### CI
Workflows are valid. If Actions shows 0 steps, clear the GitHub account **billing lock**, then re-run.

## Live testing checklist (owner)

For each platform you care about:

1. Complete developer / partner approval (see lead times in root README / adapter READMEs).
2. `roasforge connect <platform_id>`
3. `roasforge doctor`
4. `roasforge audit` → `plan` → `apply` (dry-run) → optional `--approve` on a sandbox account only.

## GitHub SEO notes

- Default GitHub search hits **name + description + topics** (README only with `in:readme`).
- Put channel keywords in the description and topics, not just the README body.
- Keep activity visible (releases, CI green, responsive issues).
