# LinkedIn Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `202411`

## Official docs
https://learn.microsoft.com/en-us/linkedin/marketing/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `LINKEDIN_ACCESS_TOKEN`.
3. Typical approval lead time: **r_ads/rw_ads App Review: 1–2 weeks**.
4. Run `roasforge connect linkedin_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/linkedin-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
LinkedIn Ads, PPC, ROAS, POAS, ad automation, RoasForge
