import { StubAdapter } from "../base.js";

/** Etsy Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class EtsyAdsAdapter extends StubAdapter {
  constructor() {
    super("etsy_ads", "Etsy Ads");
  }
}
