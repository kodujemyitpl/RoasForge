# The Trade Desk adapter

**Status:** Tier 3 stub — schema + CSV import path so anyone can contribute.

## Why this folder exists
RoasForge aims for breadth across every ad channel so merchants searching GitHub for "The Trade Desk" find a profit-first optimizer (POAS), not just platform ROAS tools.

## How to contribute (good first issue)
1. Copy `packages/adapters/src/_template`
2. Implement `auth`, `listAccounts`, `fetchCampaigns`, `fetchInsights`
3. Add a fixture + unit test for normalization
4. Update the platform matrix in the root README
5. Open a PR — see `CONTRIBUTING.md` ("Add a new ad platform in 30 minutes")

## Temporary workaround
Use the generic CSV / Google Sheets adapter:
```bash
roasforge import --platform the_trade_desk --file ./exports/the-trade-desk-insights.csv
```

## Labels
`good first issue` · `adapter` · `the-trade-desk` · `help wanted`
