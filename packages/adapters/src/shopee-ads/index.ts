import { StubAdapter } from "../base.js";

/** Shopee Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class ShopeeAdsAdapter extends StubAdapter {
  constructor() {
    super("shopee_ads", "Shopee Ads");
  }
}
