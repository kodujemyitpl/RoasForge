# Criteo Marketing API adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `2024-10`

## Official docs
https://developers.criteo.com/marketing-solutions/docs

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `CRITEO_CLIENT_ID + SECRET`.
3. Typical approval lead time: **Consent: days–weeks**.
4. Run `roasforge connect criteo` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/criteo/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Criteo Marketing API, PPC, ROAS, POAS, ad automation, RoasForge
