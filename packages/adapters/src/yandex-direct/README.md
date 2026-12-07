# Yandex Direct adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v5`

## Official docs
https://yandex.com/dev/direct/doc/dg/concepts/about.html

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `YANDEX_DIRECT_TOKEN`.
3. Typical approval lead time: **OAuth + Direct: days**.
4. Run `roasforge connect yandex_direct` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/yandex-direct/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Yandex Direct, PPC, ROAS, POAS, ad automation, RoasForge
