import { StubAdapter } from "../base.js";

/** Allegro Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class AllegroAdsAdapter extends StubAdapter {
  constructor() {
    super("allegro_ads", "Allegro Ads");
  }
}
