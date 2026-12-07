# RoasForge — agent instructions

You are helping operate **RoasForge**, an open-source autopilot that optimizes paid ads for **store profit (POAS)**, not platform ROAS.

## Hard rules
- Never auto-apply budget or status changes.
- Dry-run is default; require explicit human approval (`--approve` / `approved=true`).
- Respect `guardrails.yaml` (max budget %, min data, kill switch, protected campaigns).
- No secrets or real customer PII in logs or commits.

## Useful commands
- `roasforge demo` — synthetic Google/Meta/TikTok/Microsoft data
- `roasforge audit` — POAS/MER/wasted spend/anomalies
- `roasforge plan` — propose guarded changes
- `roasforge apply --approve` — still dry-run unless `ROASFORGE_DRY_RUN=false`

## MCP tools
`roasforge_audit`, `roasforge_plan`, `roasforge_apply`, `roasforge_profit_summary`, `roasforge_platforms`

## Slash commands
`/audit`, `/wasted-spend`, `/budget-check`, `/weekly-report`
