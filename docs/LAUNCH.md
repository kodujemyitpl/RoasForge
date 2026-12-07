# RoasForge launch checklist (v0.1.0)

## Optimized GitHub repository description (≤350 chars)

```
Open-source ad automation for Google Ads, Meta Ads, TikTok Ads, Bing/Microsoft Ads & 30+ channels — optimize for store profit (POAS/MER), not vanity ROAS. WooCommerce, Shopify, Shoper. MCP + CLI + guardrails. Never auto-applies.
```

(~240 chars — keywords first for GitHub default search on name/description/topics.)

## Exactly 20 recommended topics

Set these in **Settings → General → Topics**:

1. `google-ads`
2. `facebook-ads`
3. `meta-ads`
4. `instagram-ads`
5. `tiktok-ads`
6. `bing-ads`
7. `microsoft-ads`
8. `linkedin-ads`
9. `amazon-ads`
10. `ppc`
11. `ad-automation`
12. `marketing-automation`
13. `poas`
14. `roas`
15. `mcp-server`
16. `ai-agent`
17. `ecommerce`
18. `shopify`
19. `woocommerce`
20. `typescript`

## GitHub SEO notes (from research)

- Default GitHub search hits **name + description + topics** (README only with `in:readme`).
- Put channel keywords in the description and topics, not just the README body.
- Keep activity visible (releases, CI green, responsive issues).
- Social preview image: `.github/social-preview.png` (1280×640).
- Per-platform docs under `docs/platforms/*` help `in:readme` and Google.

## Awesome-lists to PR

- [awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers)
- [awesome-adtech](https://github.com/AirGrid/awesome-adtech)
- [awesome-agentic-advertising](https://github.com/jshorwitz/awesome-agentic-advertising)
- [awesome-adops-automation](https://github.com/adops-tool/awesome-adops-automation)
- [awesome-marketing](https://github.com/bestofmarketing/awesome-marketing)
- [smithery / mcp.so registries](https://mcp.so) for the MCP server package

## Launch channels

- Hacker News: **Show HN: RoasForge – optimize Google/Meta/TikTok ads for store profit (POAS)**
- Product Hunt
- Reddit: r/PPC, r/FacebookAds, r/googleads, r/ecommerce, r/shopify, r/WooCommerce
- dev.to / Hashnode: “Why ROAS lies — introducing POAS with RoasForge”
- X/Twitter short demo clip
- Polish communities: Shoper / e-commerce Facebook groups, LinkedIn (author: KODUJEMY IT)
- MCP directories and Claude/Cursor community posts

## Social preview

Upload `.github/social-preview.png` under **Settings → Custom preview**.

## v0.1.0 release notes draft

**Title:** RoasForge v0.1.0 — profit-first ad automation (POAS)

**Body:**

```markdown
First public release of RoasForge.

### Highlights
- Optimize Google Ads, Meta Ads, TikTok Ads (+ 30 channels) for **POAS / MER / break-even ROAS**
- Store connectors: WooCommerce, Shopify, Shoper (+ CSV)
- YAML guardrails, dry-run default, explicit approval, audit log, rollback
- CLI + MCP server + local dashboard
- `pnpm demo` / `docker compose up` with synthetic multi-channel data

### Install
pnpm install && pnpm demo

### Notes
Tier 1 = real API clients with guarded writes. Tier 2 = read shapes. Tier 3 = stubs + CSV — contributions welcome.
```

## Checklist before announcing

- [ ] Description + 20 topics set on GitHub
- [ ] Social preview uploaded
- [ ] CI green on `main`
- [ ] `v0.1.0` tag + GitHub Release published
- [ ] Demo GIF/SVG in README renders
- [ ] Awesome-list PRs opened
- [ ] Show HN / PH / Reddit posts scheduled
- [ ] No secrets in repo (scan `.env`)
