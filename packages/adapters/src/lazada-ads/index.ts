import { StubAdapter } from "../base.js";

/** Lazada Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class LazadaAdsAdapter extends StubAdapter {
  constructor() {
    super("lazada_ads", "Lazada Ads");
  }
}
