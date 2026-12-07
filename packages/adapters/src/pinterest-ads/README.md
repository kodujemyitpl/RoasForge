# Pinterest Ads adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://developers.pinterest.com/docs/api/v5/

## Env vars
See root `.env.example` for `PINTEREST_ADS_*` keys.

## Normalization
`normalizePinterestAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
Pinterest Ads, PPC, ROAS, POAS, ad automation, RoasForge
