# RoasForge

**Open-source’owy autopilot reklam, który optymalizuje Google Ads, Meta Ads, TikTok Ads i 30+ kanałów pod zysk sklepu (POAS) — nie pod ROAS z panelu. Podłącz WooCommerce, Shopify lub Shoper; agent proponuje zmiany z bezpiecznikami YAML — Ty zatwierdzasz.**

[English](README.md) · [Polski](README.pl.md)

## Szybki start

```bash
pnpm install
pnpm demo
pnpm --filter @roasforge/dashboard dev
# albo: docker compose up
```

```bash
pnpm exec roasforge audit
pnpm exec roasforge plan
pnpm exec roasforge apply --approve   # domyślnie dry-run
```

## Dlaczego POAS, nie ROAS?

ROAS z Google Ads / Facebook Ads / TikTok Ads ignoruje COGS, wysyłkę, prowizje i zwroty. Przy marży wkładu 25% break-even ROAS = 4,0 — „dobry” ROAS 3,5 może oznaczać stratę.

RoasForge liczy **POAS**, **MER**, **marżę wkładu** i **break-even ROAS** per kampania, z reconciliacją atrybucji sklep vs panel.

## Platformy

Google Ads, Meta Ads (Facebook + Instagram), TikTok Ads (Tier 1: odczyt + strzeżony zapis), Microsoft Advertising / Bing Ads, LinkedIn Ads, Pinterest, Snapchat, X/Twitter Ads, Reddit Ads, Amazon Ads, Apple Search Ads, YouTube, Taboola, Outbrain, Criteo, Allegro Ads, Ceneo, WP Ads i inne (Tier 2/3 + CSV). Pełna tabela: [README.md](README.md).

## Sklepy

WooCommerce, Shopify, Shoper (Tier 1) + CSV; stuby: Magento, PrestaShop, BigCommerce, IdoSell, Allegro.

## Bezpieczeństwo

Dry-run domyślnie, `guardrails.yaml`, wymagane `--approve`, log audytu, rollback. **Nigdy auto-apply.**

## Autor

**KODUJEMY IT** / [kodujemyitpl](https://github.com/kodujemyitpl) · Licencja MIT
