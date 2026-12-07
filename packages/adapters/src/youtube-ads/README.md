# YouTube Ads (via Google Ads) adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** `v18`

## Official docs
https://developers.google.com/google-ads/api/docs/start

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `GOOGLE_ADS_DEVELOPER_TOKEN + ACCESS_TOKEN`.
3. Typical approval lead time: **Same as Google Ads developer token**.
4. Run `roasforge connect youtube_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Guarded writes: pause/enable/budget/bid (never auto-apply)

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/youtube-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
YouTube Ads (via Google Ads), PPC, ROAS, POAS, ad automation, RoasForge
