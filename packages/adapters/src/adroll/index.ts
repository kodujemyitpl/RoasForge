import { StubAdapter } from "../base.js";

/** AdRoll — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class AdrollAdapter extends StubAdapter {
  constructor() {
    super("adroll", "AdRoll");
  }
}
