import { StubAdapter } from "../base.js";

/** Quora Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class QuoraAdsAdapter extends StubAdapter {
  constructor() {
    super("quora_ads", "Quora Ads");
  }
}
