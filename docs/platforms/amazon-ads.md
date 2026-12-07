# Amazon Ads SP/SB/SD with RoasForge

Optimize **Amazon Ads SP/SB/SD** for **store profit (POAS/MER/break-even)** — not vanity platform ROAS — with RoasForge.

| Field | Value |
| --- | --- |
| Maturity | **Beta** |
| API version (pinned) | `v3` |
| Credentials | `AMAZON_ADS_CLIENT_ID + REFRESH_TOKEN + PROFILE_ID` |
| Typical approval lead time | LWA + Ads API: 1–2 weeks |
| Live account verified in CI | No — fixtures/docs only |

## Setup

1. Follow the official developer docs linked from `packages/adapters/src/*/README.md`.
2. Run `roasforge connect` for guided env/vault setup.
3. Validate with `roasforge doctor`.
4. `roasforge audit` → `plan` → `apply` (dry-run). Use `--approve` only on sandbox accounts.

## Safety\n\nDry-run by default. Guardrails + explicit `--approve`. Never auto-applies.\n
## Related

- Root matrix: [README.md](../../README.md)
- Adapter folder under `packages/adapters/src/`
