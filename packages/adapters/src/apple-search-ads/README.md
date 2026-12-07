# Apple Search Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v5`

## Official docs
https://developer.apple.com/documentation/apple_search_ads

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `APPLE_SEARCH_ADS_CLIENT_ID + KEY_ID`.
3. Typical approval lead time: **JWT certs: same day once ready**.
4. Run `roasforge connect apple_search_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/apple-search-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Apple Search Ads, PPC, ROAS, POAS, ad automation, RoasForge
