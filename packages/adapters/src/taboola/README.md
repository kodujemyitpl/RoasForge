# Taboola Backstage adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v1.0`

## Official docs
https://developers.taboola.com/backstage-api/reference

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `TABOOLA_CLIENT_ID + SECRET`.
3. Typical approval lead time: **Backstage via AM: days**.
4. Run `roasforge connect taboola` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/taboola/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Taboola Backstage, PPC, ROAS, POAS, ad automation, RoasForge
