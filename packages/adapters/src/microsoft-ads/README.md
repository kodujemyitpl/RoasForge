# Microsoft Advertising (Bing Ads) adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://learn.microsoft.com/en-us/advertising/guides/

## Env vars
See root `.env.example` for `MICROSOFT_ADS_*` keys.

## Normalization
`normalizeMicrosoftAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
Microsoft Advertising (Bing Ads), PPC, ROAS, POAS, ad automation, RoasForge
