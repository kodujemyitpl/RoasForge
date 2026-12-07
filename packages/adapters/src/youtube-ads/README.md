# YouTube Ads (via Google Ads) adapter

**Status:** Tier 2 — read-only insights against real API shapes; guarded writes are TODO.

## Official docs
https://developers.google.com/google-ads/api/docs/start

## Env vars
See root `.env.example` for `YOUTUBE_ADS_*` keys.

## Normalization
`normalizeYoutubeAdsInsight` maps vendor rows → RoasForge `InsightRow`.

## Good first issues
- [ ] Wire OAuth / token refresh
- [ ] Implement `listAccounts` + `fetchCampaigns`
- [ ] Implement `fetchInsights` daily pull
- [ ] Add fixture JSON under `fixtures/` and a vitest case
- [ ] Propose guarded `set_budget` / `pause_campaign` (still dry-run by default)

## Search keywords
YouTube Ads (via Google Ads), PPC, ROAS, POAS, ad automation, RoasForge
