import { StubAdapter } from "../base.js";

/** Criteo — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class CriteoAdapter extends StubAdapter {
  constructor() {
    super("criteo", "Criteo");
  }
}
