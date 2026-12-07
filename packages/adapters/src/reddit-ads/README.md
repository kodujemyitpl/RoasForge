# Reddit Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v3`

## Official docs
https://ads-api.reddit.com/docs/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `REDDIT_ACCESS_TOKEN`.
3. Typical approval lead time: **Ads API partner: days–weeks**.
4. Run `roasforge connect reddit_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/reddit-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Reddit Ads, PPC, ROAS, POAS, ad automation, RoasForge
