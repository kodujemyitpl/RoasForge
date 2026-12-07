# X Ads (Twitter Ads) adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://developer.x.com/en/docs/x-ads-api

## Env vars
See root `.env.example` for `X_ADS_*` keys.

## Normalization
`normalizeXAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
X Ads (Twitter Ads), PPC, ROAS, POAS, ad automation, RoasForge
