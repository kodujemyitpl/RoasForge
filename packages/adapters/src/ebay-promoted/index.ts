import { StubAdapter } from "../base.js";

/** eBay Promoted Listings — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class EbayPromotedAdapter extends StubAdapter {
  constructor() {
    super("ebay_promoted", "eBay Promoted Listings");
  }
}
