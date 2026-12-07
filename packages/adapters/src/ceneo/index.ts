import { StubAdapter } from "../base.js";

/** Ceneo Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class CeneoAdapter extends StubAdapter {
  constructor() {
    super("ceneo", "Ceneo Ads");
  }
}
