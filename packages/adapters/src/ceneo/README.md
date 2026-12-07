# Ceneo Ads adapter

**Status:** Import-only — **no public third-party ads management API** is available for automation.

RoasForge does **not** pretend otherwise. Use CSV / report export import.

## How to import
1. Export daily performance from the Ceneo advertiser panel (CSV).
2. Map columns to the RoasForge insights schema (see `packages/adapters/src/csv`).
3. Run:
```bash
roasforge connect ceneo
# or
pnpm exec roasforge platforms
```
Then point the CSV adapter / import path at your export file.

## Verification
- **Live API:** n/a (none)
- **CSV import:** covered by adapter contract / CSV tests

## Labels
`import-only` · `adapter` · `ceneo`
