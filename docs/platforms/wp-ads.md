# Wirtualna Polska / WP Ads with RoasForge

Optimize **Wirtualna Polska / WP Ads** for **store profit (POAS/MER/break-even)** — not vanity platform ROAS — with RoasForge.

| Field | Value |
| --- | --- |
| Maturity | **Import-only** |
| API version (pinned) | `n/a` |
| Credentials | `CSV export from panel` |
| Typical approval lead time | n/a — no public self-serve ads API |
| Live account verified in CI | No (n/a) |

## Setup

1. Follow the official developer docs linked from `packages/adapters/src/*/README.md`.
2. Run `roasforge connect` for guided env/vault setup.
3. Validate with `roasforge doctor`.
4. `roasforge audit` → `plan` → `apply` (dry-run). Use `--approve` only on sandbox accounts.

## Import-only note\n\nThere is **no usable public/partner ads API** for automation. RoasForge supports **CSV / report-export import** only. Do not expect OAuth against this channel.\n
## Related

- Root matrix: [README.md](../../README.md)
- Adapter folder under `packages/adapters/src/`
