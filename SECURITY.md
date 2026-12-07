# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x | Yes |

## Reporting a vulnerability

Email security concerns to the maintainers via GitHub Security Advisories on [kodujemyitpl/RoasForge](https://github.com/kodujemyitpl/RoasForge).

Please **do not** open public issues for vulnerabilities that could enable unauthorized ad account writes.

## Design guarantees

- **Never auto-apply** budget or status changes.
- Dry-run is the default (`ROASFORGE_DRY_RUN=true`, `guardrails.yaml`).
- Writes require explicit `--approve` / MCP `approved=true`.
- YAML guardrails can block actions, cap budget deltas, protect campaigns, and enable a kill switch.
- No secrets belong in the repository — use `.env` locally (see `.env.example`).
