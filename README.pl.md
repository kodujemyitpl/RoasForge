# RoasForge

**Open-source’owy autopilot reklam, który optymalizuje Google Ads, Meta Ads, TikTok Ads i 30+ kanałów pod zysk sklepu (POAS) — nie pod ROAS z panelu. Podłącz WooCommerce, Shopify, Shoper, Magento i inne; agent proponuje zmiany z bezpiecznikami YAML — Ty zatwierdzasz.**

[English](README.md) · [Polski](README.pl.md)

## Szybki start

```bash
pnpm install
pnpm demo
pnpm --filter @roasforge/dashboard dev
# albo: docker compose up
```

```bash
pnpm exec roasforge connect google_ads
pnpm exec roasforge doctor
pnpm exec roasforge audit
pnpm exec roasforge plan
pnpm exec roasforge apply --approve   # domyślnie dry-run
```

## Dlaczego POAS, nie ROAS?

ROAS z Google Ads / Facebook Ads / TikTok Ads ignoruje COGS, wysyłkę, prowizje i zwroty. Przy marży wkładu 25% break-even ROAS = 4,0 — „dobry” ROAS 3,5 może oznaczać stratę.

RoasForge liczy **POAS**, **MER**, **marżę wkładu** i **break-even ROAS** per kampania, z reconciliacją atrybucji sklep vs panel.

## Statusy (v0.2)

| Status | Znaczenie |
| --- | --- |
| **Stable** | Klient produkcyjny; zweryfikowany względem docs + fixtures |
| **Beta** | Pełny klient (auth, paginacja, backoff, insights; zapis tam gdzie w tabeli) — bez soak testu na żywym koncie w CI |
| **Import-only** | Brak publicznego API — tylko CSV / eksport raportów |

Pełna tabela platform i sklepów: [README.md](README.md).

## Sklepy

WooCommerce / Shopify / Shoper (Stable) oraz Magento 2, PrestaShop, BigCommerce, IdoSell, Allegro Orders (Beta) — zamówienia, zwroty, wysyłka, opłaty, multi-currency + CSV.

## Bezpieczeństwo

Dry-run domyślnie, `guardrails.yaml`, wymagane `--approve`, idempotentny apply, szyfrowany vault tokenów, log audytu, rollback. **Nigdy auto-apply.**

## Autor

**KODUJEMY IT** / [kodujemyitpl](https://github.com/kodujemyitpl) · Licencja MIT
