# Etsy Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v3`

## Official docs
https://developers.etsy.com/documentation/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `ETSY_ACCESS_TOKEN + API_KEY`.
3. Typical approval lead time: **Open API key: same day**.
4. Run `roasforge connect etsy_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/etsy-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Etsy Ads, PPC, ROAS, POAS, ad automation, RoasForge
