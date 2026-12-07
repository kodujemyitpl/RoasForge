# Pinterest Shopping adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v5`

## Official docs
https://developers.pinterest.com/docs/api/v5/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `PINTEREST_ACCESS_TOKEN`.
3. Typical approval lead time: **Same Pinterest ads/catalogs scopes**.
4. Run `roasforge connect pinterest_shopping` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/pinterest-shopping/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Pinterest Shopping, PPC, ROAS, POAS, ad automation, RoasForge
