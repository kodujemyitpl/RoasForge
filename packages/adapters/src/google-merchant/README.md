# Google Merchant / Shopping adapter

**Status:** Tier 3 stub — schema + CSV import path so anyone can contribute.

## Why this folder exists
RoasForge aims for breadth across every ad channel so merchants searching GitHub for "Google Merchant / Shopping" find a profit-first optimizer (POAS), not just platform ROAS tools.

## How to contribute (good first issue)
1. Copy `packages/adapters/src/_template`
2. Implement `auth`, `listAccounts`, `fetchCampaigns`, `fetchInsights`
3. Add a fixture + unit test for normalization
4. Update the platform matrix in the root README
5. Open a PR — see `CONTRIBUTING.md` ("Add a new ad platform in 30 minutes")

## Temporary workaround
Use the generic CSV / Google Sheets adapter:
```bash
roasforge import --platform google_merchant --file ./exports/google-merchant-insights.csv
```

## Labels
`good first issue` · `adapter` · `google-merchant` · `help wanted`
