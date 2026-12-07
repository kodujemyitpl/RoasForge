# Apple Search Ads adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://developer.apple.com/documentation/apple_search_ads

## Env vars
See root `.env.example` for `APPLE_SEARCH_ADS_*` keys.

## Normalization
`normalizeAppleSearchAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
Apple Search Ads, PPC, ROAS, POAS, ad automation, RoasForge
