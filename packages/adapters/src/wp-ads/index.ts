import { StubAdapter } from "../base.js";

/** Wirtualna Polska / WP Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class WpAdsAdapter extends StubAdapter {
  constructor() {
    super("wp_ads", "Wirtualna Polska / WP Ads");
  }
}
