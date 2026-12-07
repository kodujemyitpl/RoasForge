# Microsoft Advertising (Bing Ads) adapter

**Status:** Beta — full Tier-1-quality client (OAuth, pagination, backoff/retry, daily insights, guarded writes).

**API version (pinned):** Bing Ads API **v13**

## Official docs
https://learn.microsoft.com/en-us/advertising/guides/?view=bingads-13

## Setup / credentials
1. Create an app in the Microsoft identity platform and request Advertising API scopes.
2. Request a **developer token** (sandbox first; production review typically **1–5 business days**).
3. Store tokens via `roasforge connect microsoft_ads` or env vars (`MICROSOFT_ADS_*` in `.env.example`).
4. Validate with `roasforge doctor`.

## Capabilities
- OAuth / access token auth
- Account + campaign listing with pagination
- Daily insights
- Guarded writes: pause/enable, budget, bid (dry-run by default; `--approve` required)
- Rate-limit handling with Retry-After / exponential backoff
- Error mapping → `RoasForgeError`

## Verification
- **Docs + fixtures:** yes (`packages/adapters/src/fixtures/microsoft-ads/`)
- **Live account:** not verified in CI (owner must supply developer token)

## Search keywords
Microsoft Advertising, Bing Ads, PPC, ROAS, POAS, ad automation, RoasForge
