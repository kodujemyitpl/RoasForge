import { StubAdapter } from "../base.js";

/** Taboola — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class TaboolaAdapter extends StubAdapter {
  constructor() {
    super("taboola", "Taboola");
  }
}
