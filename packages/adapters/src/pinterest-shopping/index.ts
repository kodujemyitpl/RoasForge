import { StubAdapter } from "../base.js";

/** Pinterest Shopping — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class PinterestShoppingAdapter extends StubAdapter {
  constructor() {
    super("pinterest_shopping", "Pinterest Shopping");
  }
}
