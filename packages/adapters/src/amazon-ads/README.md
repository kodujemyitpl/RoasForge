# Amazon Ads (SP/SB/SD) adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v3`

## Official docs
https://advertising.amazon.com/API/docs/en-us

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `AMAZON_ADS_CLIENT_ID + REFRESH_TOKEN + PROFILE_ID`.
3. Typical approval lead time: **LWA + Ads API: 1–2 weeks**.
4. Run `roasforge connect amazon_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/amazon-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Amazon Ads (SP/SB/SD), PPC, ROAS, POAS, ad automation, RoasForge
