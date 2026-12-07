# Pinterest Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v5`

## Official docs
https://developers.pinterest.com/docs/api/v5/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `PINTEREST_ACCESS_TOKEN`.
3. Typical approval lead time: **Ads scope review: days–weeks**.
4. Run `roasforge connect pinterest_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/pinterest-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Pinterest Ads, PPC, ROAS, POAS, ad automation, RoasForge
