# RoasForge

**Open-source ad automation that optimizes Google Ads, Meta Ads, TikTok Ads & 30+ channels for store profit (POAS) — not vanity platform ROAS. Connect WooCommerce, Shopify, or Shoper; the agent proposes changes with YAML guardrails — you approve.**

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
pnpm demo                 # synthetic Google + Meta + TikTok + Microsoft data
pnpm --filter @roasforge/dashboard dev
```

Or with Docker:

```bash
docker compose up
# → http://localhost:4173
```

Then:

```bash
pnpm exec roasforge audit
pnpm exec roasforge plan
pnpm exec roasforge apply --approve   # dry-run by default; never auto-applies
```

## Supported platforms

| Platform | Status | Capabilities |
| --- | --- | --- |
| **Google Ads** | Tier 1 | Read + guarded write |
| **Meta Ads** (Facebook Ads + Instagram Ads) | Tier 1 | Read + guarded write |
| **TikTok Ads** | Tier 1 | Read + guarded write |
| **Microsoft Advertising** (Bing Ads) | Tier 2 | Read-only insights |
| **LinkedIn Ads** | Tier 2 | Read-only |
| **Pinterest Ads** | Tier 2 | Read-only |
| **Snapchat Ads** | Tier 2 | Read-only |
| **X Ads** (Twitter Ads) | Tier 2 | Read-only |
| **Reddit Ads** | Tier 2 | Read-only |
| **Amazon Ads** (Sponsored Products) | Tier 2 | Read-only |
| **Apple Search Ads** | Tier 2 | Read-only |
| **YouTube Ads** (via Google Ads) | Tier 2 | Read-only |
| **Quora Ads** | Tier 3 | Stub + CSV |
| **Taboola** | Tier 3 | Stub + CSV |
| **Outbrain** | Tier 3 | Stub + CSV |
| **Criteo** | Tier 3 | Stub + CSV |
| **Yandex Direct** | Tier 3 | Stub + CSV |
| **Baidu Ads** | Tier 3 | Stub + CSV |
| **Naver Ads** | Tier 3 | Stub + CSV |
| **Spotify Ads** | Tier 3 | Stub + CSV |
| **Allegro Ads** | Tier 3 | Stub + CSV |
| **Ceneo Ads** | Tier 3 | Stub + CSV |
| **Wirtualna Polska / WP Ads** | Tier 3 | Stub + CSV |
| **Mercado Libre Ads** | Tier 3 | Stub + CSV |
| **Etsy Ads** | Tier 3 | Stub + CSV |
| **eBay Promoted Listings** | Tier 3 | Stub + CSV |
| **Shopee Ads** / **Lazada Ads** | Tier 3 | Stub + CSV |
| **The Trade Desk** | Tier 3 | Stub + CSV |
| **AdRoll** | Tier 3 | Stub + CSV |
| **Google Merchant / Shopping** | Tier 3 | Stub + CSV |
| **Pinterest Shopping** | Tier 3 | Stub + CSV |
| **CSV / Google Sheets** (any channel) | Built-in | Import |

Each platform has a SEO doc under [`docs/platforms/`](docs/platforms/) (e.g. [TikTok Ads optimization with RoasForge](docs/platforms/tiktok-ads.md)).

## Supported stores

| Store | Status |
| --- | --- |
| **WooCommerce** | Tier 1 — REST |
| **Shopify** | Tier 1 — Admin GraphQL |
| **Shoper** | Tier 1 — REST |
| Magento / PrestaShop / BigCommerce / IdoSell / Allegro Orders | Stubs — PRs welcome |
| **CSV** orders + COGS | Built-in fallback |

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
  Core --> CLI[CLI]
  Core --> MCP[MCP Server]
  Core --> Dash[Dashboard]
```

## Safety model

1. **Propose** changes from audit rules  
2. **Guardrails** (`guardrails.yaml`): max budget %, min spend/conversions/days, blocked actions, protected campaigns, kill switch  
3. **Dry-run by default**  
4. **Explicit `--approve`** required to apply  
5. **Audit log** + **rollback token**

RoasForge **never auto-applies**.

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

Claude Code slash commands live in [`.claude/commands/`](.claude/commands/).

## POAS vs ROAS (FAQ teaser)

**Q: My Meta Ads ROAS is 3.5 — am I profitable?**  
**A:** Only if break-even ROAS ≤ 3.5. At 25% contribution margin, break-even is **4.0** — you are losing money. RoasForge shows both.

**Q: Does it replace Google Ads Scripts / official MCPs?**  
**A:** No. It complements them with **store profit**, multi-channel coverage, and a single guarded write path.

**Q: Can it write to my ad accounts?**  
**A:** Tier 1 adapters can, but only after guardrails + dry-run + `--approve`. Kill switch available.

## Comparison (no shade)

| Capability | RoasForge | Typical Ads MCP | Skill packs | MMM libs |
| --- | --- | --- | --- | --- |
| Multi-channel breadth | 30+ | Usually 1–5 | Varies | N/A |
| Store connectors | Woo/Shopify/Shoper | Rare | Rare | N/A |
| POAS / break-even | Yes | Usually ROAS only | Rare | Macro |
| Guardrails + dry-run + approval | Yes | Mixed | N/A | N/A |
| Local demo / Docker | Yes | Rare | N/A | N/A |
| License | MIT | Mixed | Mixed | Apache/MIT |

## Monorepo

```
packages/core          Profit engine, audit, guardrails, SQLite
packages/adapters      Google / Meta / TikTok / Bing / … plugins
packages/stores        WooCommerce, Shopify, Shoper, CSV
packages/cli           roasforge CLI
packages/mcp-server    MCP for AI agents
apps/dashboard         Local web UI
```

## Roadmap

- [ ] Deeper Microsoft Ads + LinkedIn write paths  
- [ ] Slack / Telegram anomaly alerts  
- [ ] Hosted demo  
- [ ] Meridian / PyMC-Marketing export hooks  
- [ ] Polish payment fee presets (Blik / card)  

See [CHANGELOG](CHANGELOG.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) — including **Add a new ad platform in 30 minutes**. Tier 3 folders are labeled for `good first issue`.

## Author

Built by **KODUJEMY IT** ([kodujemyitpl](https://github.com/kodujemyitpl)).

## License

[MIT](LICENSE)
