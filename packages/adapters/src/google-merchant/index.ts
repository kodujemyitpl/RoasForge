import { StubAdapter } from "../base.js";

/** Google Merchant / Shopping — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class GoogleMerchantAdapter extends StubAdapter {
  constructor() {
    super("google_merchant", "Google Merchant / Shopping");
  }
}
