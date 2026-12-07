# RoasForge

**Open-source ad automation that optimizes Google Ads, Meta Ads, TikTok Ads & 30+ channels for store profit (POAS) — not vanity platform ROAS. Connect WooCommerce, Shopify, Shoper, Magento, and more; the agent proposes changes with YAML guardrails — you approve.**

[![CI](https://github.com/kodujemyitpl/RoasForge/actions/workflows/ci.yml/badge.svg)](https://github.com/kodujemyitpl/RoasForge/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node 20+](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-Claude%20%26%20Cursor-blue)](packages/mcp-server)
[![pnpm](https://img.shields.io/badge/pnpm-monorepo-f69220)](package.json)

[English](README.md) · [Polski](README.pl.md) · [Docs](docs/) · [Launch guide](docs/LAUNCH.md) · [Contributing](CONTRIBUTING.md)

![RoasForge dashboard demo](docs/assets/dashboard-demo.svg)

![RoasForge demo GIF](docs/assets/demo.gif)

<p align="center">
  <img alt="Star history" src="https://api.star-history.com/svg?repos=kodujemyitpl/RoasForge&type=Date" width="600" />
</p>

## Why RoasForge?

Most Google Ads / Facebook Ads / TikTok Ads tools chase **platform ROAS**. A 4× ROAS can still lose money after COGS, shipping, payment fees, and refunds.

RoasForge connects **ad accounts + your store**, then scores every campaign on:

| Metric | Formula | Use |
| --- | --- | --- |
| **ROAS** | revenue ÷ spend | What Google/Meta/TikTok show |
| **POAS** | contribution margin ÷ spend | **What you actually optimize** |
| **MER** | store revenue ÷ total ad spend | Blended efficiency |
| **Break-even ROAS** | 1 ÷ contribution margin rate | Below this = unprofitable |

## Quickstart (3 commands)

```bash
pnpm install
pnpm demo                 # synthetic multi-channel data
pnpm --filter @roasforge/dashboard dev
```

Or with Docker:

```bash
docker compose up
# → http://localhost:4173
```

Then:

```bash
pnpm exec roasforge connect google_ads   # guided credential setup
pnpm exec roasforge doctor               # validate configured connections
pnpm exec roasforge audit
pnpm exec roasforge plan
pnpm exec roasforge apply --approve      # dry-run by default; never auto-applies
```

## Maturity legend

| Status | Meaning |
| --- | --- |
| **Stable** | Production-shaped client; docs + fixtures verified; live account still requires your tokens |
| **Beta** | Full client (auth, pagination, backoff, insights; writes where listed) pinned to an official API version; verified against docs/fixtures only — not a live-account soak |
| **Import-only** | No usable public/partner API for automation; CSV/report import is the supported path |

All adapters default to **dry-run**. Writes need guardrails + explicit `--approve`. **Never auto-applies.**

## Supported platforms

| Platform | Status | API (pinned) | Capabilities | Live verified |
| --- | --- | --- | --- | --- |
| **Google Ads** | Stable | v18 | Read + guarded write + OAuth | No (fixtures/docs) |
| **Meta Ads** (Facebook + Instagram) | Stable | v21.0 | Read + guarded write + OAuth | No |
| **TikTok Ads** | Stable | v1.3 | Read + guarded write + OAuth | No |
| **Microsoft Advertising** (Bing) | Beta | v13 | Read + guarded write + OAuth | No |
| **LinkedIn Ads** | Beta | 202411 | Read + guarded write + OAuth | No |
| **Pinterest Ads** | Beta | v5 | Read + guarded write + OAuth | No |
| **Snapchat Ads** | Beta | v1 | Read + guarded write + OAuth | No |
| **X Ads** | Beta | 12 | Read + guarded write + OAuth | No |
| **Reddit Ads** | Beta | v3 | Read + guarded write + OAuth | No |
| **Amazon Ads** (SP/SB/SD) | Beta | v3 | Read + guarded write + OAuth | No |
| **Apple Search Ads** | Beta | v5 | Read + guarded write + OAuth | No |
| **YouTube Ads** (via Google Ads) | Beta | v18 | Read + guarded write + OAuth | No |
| **Taboola** Backstage | Beta | v1.0 | Read + OAuth | No |
| **Outbrain** Amplify | Beta | v0.1 | Read + OAuth | No |
| **Criteo** Marketing API | Beta | 2024-10 | Read + OAuth | No |
| **Yandex Direct** | Beta | v5 | Read + OAuth | No |
| **Baidu Ads** | Beta | v2 | Read + OAuth | No |
| **Naver Search Ad** | Beta | v2 | Read + OAuth | No |
| **Spotify Ads** | Beta | v3 | Read + OAuth | No |
| **Allegro Ads** | Beta | v1 | Read + OAuth | No |
| **Mercado Libre Ads** | Beta | v2 | Read + OAuth | No |
| **Etsy Ads** | Beta | v3 | Read + OAuth | No |
| **eBay** Marketing API | Beta | v1 | Read + OAuth | No |
| **The Trade Desk** | Beta | v3 | Read + OAuth | No |
| **AdRoll** | Beta | v1 | Read + OAuth | No |
| **Google Merchant Center** | Beta | v1 | Read + OAuth | No |
| **Quora Ads** | Beta | v1 | Read + OAuth (partner-gated) | No |
| **Shopee Ads** | Beta | v2 | Read + OAuth (regional partner) | No |
| **Lazada Ads** | Beta | v1 | Read + OAuth (regional partner) | No |
| **Pinterest Shopping** | Beta | v5 | Read + OAuth | No |
| **Ceneo Ads** | Import-only | n/a | CSV / report export | n/a |
| **Wirtualna Polska / WP Ads** | Import-only | n/a | CSV / report export | n/a |
| **CSV / Google Sheets** | Stable | n/a | Import any channel | Yes (local) |

Setup steps, credential env vars, and typical approval lead times: [`docs/platforms/`](docs/platforms/) and each adapter `README.md` under `packages/adapters/src/*/`.

## Supported stores

| Store | Status | Notes | Live verified |
| --- | --- | --- | --- |
| **WooCommerce** | Stable | REST; orders, refunds, fees, multi-currency | No (fixtures/docs) |
| **Shopify** | Stable | Admin GraphQL | No |
| **Shoper** | Stable | REST | No |
| **Magento 2** | Beta | REST; refunds/returns, shipping, fees, multi-currency | No |
| **PrestaShop** | Beta | Webservice; refunds/shipping/fees/FX | No |
| **BigCommerce** | Beta | REST; refunds/shipping/fees/FX | No |
| **IdoSell** | Beta | API; refunds/shipping/fees/FX | No |
| **Allegro Orders** | Beta | REST; refunds/returns/shipping/fees/FX | No |
| **CSV** orders + COGS | Stable | Built-in fallback | Yes (local) |

## Architecture

```mermaid
flowchart LR
  subgraph Ads
    G[Google Ads]
    M[Meta Ads]
    T[TikTok Ads]
    O[30+ adapters]
  end
  subgraph Stores
    W[WooCommerce]
    S[Shopify]
    H[Shoper]
    X[Magento / Presta / BC / IdoSell / Allegro]
    C[CSV]
  end
  Ads --> Core[RoasForge Core]
  Stores --> Core
  Core --> Profit[POAS / MER / Break-even]
  Core --> Audit[Audit + Anomalies]
  Audit --> Guard[YAML Guardrails]
  Guard --> Plan[Plan dry-run]
  Plan --> Approve{Human approve?}
  Approve -->|yes| Apply[Apply + Audit log]
  Approve -->|no| Stop[No write]
  Core --> CLI[CLI + doctor/connect]
  Core --> MCP[MCP Server]
  Core --> Dash[Dashboard]
```

## Safety model

1. **Propose** changes from audit rules  
2. **Guardrails** (`guardrails.yaml`): max budget %, min spend/conversions/days, blocked actions, protected campaigns, kill switch  
3. **Dry-run by default**  
4. **Explicit `--approve`** required to apply  
5. **Idempotent applies** + **audit log** + **rollback token**  
6. **Encrypted local token vault** (AES-256-GCM)

RoasForge **never auto-applies**.

## Quality bar (v0.2)

- Contract tests per adapter with recorded fixtures shaped like official API responses (no secrets)
- Property tests for profit math
- E2E: `demo → audit → plan → apply(dry-run) → rollback`
- Core coverage ≥ 80% (statements/branches/functions/lines)
- Strict TypeScript, structured logging, typed `RoasForgeError`
- `roasforge doctor` / `roasforge connect <platform>`

## MCP setup (Claude Desktop / Cursor)

```json
{
  "mcpServers": {
    "roasforge": {
      "command": "pnpm",
      "args": ["--filter", "@roasforge/mcp-server", "start"],
      "cwd": "/absolute/path/to/RoasForge"
    }
  }
}
```

Tools: `roasforge_audit`, `roasforge_plan`, `roasforge_apply`, `roasforge_profit_summary`, `roasforge_platforms`.

## POAS vs ROAS (FAQ teaser)

**Q: My Meta Ads ROAS is 3.5 — am I profitable?**  
**A:** Only if break-even ROAS ≤ 3.5. At 25% contribution margin, break-even is **4.0** — you are losing money. RoasForge shows both.

**Q: Can it write to my ad accounts?**  
**A:** Stable/Beta write-capable adapters can, but only after guardrails + dry-run + `--approve`. Kill switch available.

## Monorepo

```
packages/core          Profit engine, audit, guardrails, HTTP client, vault, SQLite
packages/adapters      Google / Meta / TikTok / Bing / … plugins + fixtures
packages/stores        WooCommerce, Shopify, Shoper, Magento, PrestaShop, …
packages/cli           roasforge CLI (doctor, connect, demo, audit, plan, apply)
packages/mcp-server    MCP for AI agents
apps/dashboard         Local web UI
```

## CI note

Workflows: `.github/workflows/ci.yml`, `.github/workflows/codeql.yml`, plus Dependabot.  
If GitHub Actions shows **0 steps** / fails before checkout, check **Settings → Billing** — an account billing lock prevents runners from starting (YAML itself is valid `ubuntu-latest`). Re-run after billing is clear.

## Roadmap

- [ ] Live-account soak tests (owner tokens) for Stable platforms  
- [ ] Slack / Telegram anomaly alerts  
- [ ] Hosted demo  
- [ ] Meridian / PyMC-Marketing export hooks  

See [CHANGELOG](CHANGELOG.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) — including **Add a new ad platform in 30 minutes**.

## Author

Built by **KODUJEMY IT** ([kodujemyitpl](https://github.com/kodujemyitpl)).

## License

[MIT](LICENSE)
