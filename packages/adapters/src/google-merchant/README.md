# Google Merchant Center adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v1`

## Official docs
https://developers.google.com/shopping-content/guides/quickstart

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `GOOGLE_MERCHANT_ACCESS_TOKEN + ID`.
3. Typical approval lead time: **Cloud OAuth: same week**.
4. Run `roasforge connect google_merchant` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/google-merchant/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Google Merchant Center, PPC, ROAS, POAS, ad automation, RoasForge
