# Naver Search Ad adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v2`

## Official docs
https://naver.github.io/searchad-apidoc/

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `NAVER_API_KEY + SECRET_KEY`.
3. Typical approval lead time: **Search Ad API license: days**.
4. Run `roasforge connect naver` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/naver/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Naver Search Ad, PPC, ROAS, POAS, ad automation, RoasForge
