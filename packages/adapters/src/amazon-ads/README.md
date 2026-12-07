# Amazon Ads (Sponsored Products) adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://advertising.amazon.com/API/docs/en-us

## Env vars
See root `.env.example` for `AMAZON_ADS_*` keys.

## Normalization
`normalizeAmazonAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
Amazon Ads (Sponsored Products), PPC, ROAS, POAS, ad automation, RoasForge
