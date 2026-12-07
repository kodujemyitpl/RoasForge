import { StubAdapter } from "../base.js";

/** Naver Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class NaverAdapter extends StubAdapter {
  constructor() {
    super("naver", "Naver Ads");
  }
}
