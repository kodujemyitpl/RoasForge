import { StubAdapter } from "../base.js";

/** Outbrain — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class OutbrainAdapter extends StubAdapter {
  constructor() {
    super("outbrain", "Outbrain");
  }
}
