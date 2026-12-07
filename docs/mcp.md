# MCP server setup

RoasForge ships an MCP server for Claude Desktop, Cursor, and any MCP client.

## Tools

| Tool | Purpose |
| --- | --- |
| `roasforge_platforms` | List Google Ads, Meta Ads, TikTok Ads, Bing/Microsoft Ads, … |
| `roasforge_audit` | POAS / MER / wasted spend / break-even / anomalies |
| `roasforge_plan` | Propose guarded changes (never applies) |
| `roasforge_apply` | Requires `approved=true`; dry-run unless `dryRun=false` |
| `roasforge_profit_summary` | Explain POAS vs ROAS + blended metrics |

## Claude Desktop config

```json
{
  "mcpServers": {
    "roasforge": {
      "command": "node",
      "args": ["/absolute/path/to/RoasForge/packages/mcp-server/dist/index.js"],
      "env": {
        "ROASFORGE_DB_PATH": "/absolute/path/to/RoasForge/data/roasforge.sqlite"
      }
    }
  }
}
```

## Cursor

Add the same server entry in Cursor MCP settings. Prefer dry-run; never auto-apply.
