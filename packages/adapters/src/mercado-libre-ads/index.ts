import { StubAdapter } from "../base.js";

/** Mercado Libre Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class MercadoLibreAdsAdapter extends StubAdapter {
  constructor() {
    super("mercado_libre_ads", "Mercado Libre Ads");
  }
}
