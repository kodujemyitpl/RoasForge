# Spotify Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v3`

## Official docs
https://developer.spotify.com/documentation/ads-api

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `SPOTIFY_ADS_ACCESS_TOKEN`.
3. Typical approval lead time: **Ads API: 1–2 weeks**.
4. Run `roasforge connect spotify_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/spotify-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Spotify Ads, PPC, ROAS, POAS, ad automation, RoasForge
