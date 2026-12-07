# X Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `12`

## Official docs
https://developer.x.com/en/docs/x-ads-api

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `X_ADS_ACCESS_TOKEN + X_ADS_ACCOUNT_ID`.
3. Typical approval lead time: **Restricted Ads API: often weeks**.
4. Run `roasforge connect x_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/x-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
X Ads, PPC, ROAS, POAS, ad automation, RoasForge
