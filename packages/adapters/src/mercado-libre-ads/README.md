# Mercado Libre Ads adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights). Read client; CSV fallback available.

**API version (pinned):** `v2`

## Official docs
https://developers.mercadolibre.com.ar/en_us/advertising

## Setup / credentials
1. Create a developer app / partner account per official docs.
2. Obtain credentials: `MERCADOLIBRE_ACCESS_TOKEN`.
3. Typical approval lead time: **Partner by country: days–weeks**.
4. Run `roasforge connect mercado_libre_ads` then `roasforge doctor`.

Env keys are listed in root `.env.example`.

## Capabilities
- OAuth/token auth
- Pagination + rate-limit backoff
- Daily insights
- Typed error mapping
- Read-focused; use plan/apply only where platform supports guarded writes upstream

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/mercado-libre-ads/`)
- **Live account:** not verified in CI — owner must supply tokens after platform approval

## Search keywords
Mercado Libre Ads, PPC, ROAS, POAS, ad automation, RoasForge
