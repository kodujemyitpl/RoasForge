import { StubAdapter } from "../base.js";

/** The Trade Desk — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class TheTradeDeskAdapter extends StubAdapter {
  constructor() {
    super("the_trade_desk", "The Trade Desk");
  }
}
