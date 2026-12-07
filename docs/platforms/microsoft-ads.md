# Microsoft Advertising (Bing Ads) optimization with RoasForge

Microsoft Advertising / Bing Ads read-only insights with RoasForge — writes on the roadmap.

## Why RoasForge (not another Microsoft Advertising (Bing Ads) ROAS script)

Most Microsoft Advertising (Bing Ads) tools optimize for **platform ROAS**. RoasForge optimizes for **store profit**:

| Metric | Meaning |
|---|---|
| **ROAS** | Revenue ÷ ad spend (what Microsoft Advertising (Bing Ads) reports) |
| **POAS** | Contribution margin ÷ ad spend (after COGS, shipping, fees, refunds) |
| **MER** | Total store revenue ÷ total ad spend (blended) |
| **Break-even ROAS** | `1 / contribution_margin_rate` |

## Quickstart

```bash
pnpm install
pnpm demo
# or
docker compose up
```

Configure credentials in `.env` (see `.env.example`), then:

```bash
roasforge audit
roasforge plan
roasforge apply --approve   # dry-run by default
```

## MCP

Use the RoasForge MCP server from Claude Desktop or Cursor to ask: *"Audit my Microsoft Advertising (Bing Ads) account for wasted spend and below break-even campaigns."*

## Contributing

See `packages/adapters/src/` and [CONTRIBUTING.md](../../CONTRIBUTING.md). Good first issues welcome for fixtures and write paths.

## Related

- [Google Ads](./google-ads.md) · [Meta Ads](./meta-ads.md) · [TikTok Ads](./tiktok-ads.md) · [Microsoft Advertising](./microsoft-ads.md)
