# The Trade Desk adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v3`

## Official docs
https://partner.thetradedesk.com/v3/portal/api/doc/InfoAboutTheApi

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `TTD_ACCESS_TOKEN + PARTNER_ID`.
3. Typical approval lead time: **Partner contract: weeks**.
4. Run `roasforge connect the_trade_desk` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/the-trade-desk/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
The Trade Desk, PPC, ROAS, POAS, ad automation, RoasForge
