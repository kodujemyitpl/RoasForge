# Snapchat Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v1`

## Official docs
https://marketingapi.snapchat.com/docs/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `SNAPCHAT_ACCESS_TOKEN`.
3. Typical approval lead time: **Marketing API access: days**.
4. Run `roasforge connect snapchat_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/snapchat-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Snapchat Ads, PPC, ROAS, POAS, ad automation, RoasForge
