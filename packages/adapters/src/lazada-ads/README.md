# Lazada Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v1`

## Official docs
https://open.lazada.com/doc/doc.htm

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `LAZADA_APP_KEY + ACCESS_TOKEN`.
3. Typical approval lead time: **Open Platform: weeks (regional)**.
4. Run `roasforge connect lazada_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/lazada-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Lazada Ads, PPC, ROAS, POAS, ad automation, RoasForge
