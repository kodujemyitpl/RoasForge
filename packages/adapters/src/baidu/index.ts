import { StubAdapter } from "../base.js";

/** Baidu Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class BaiduAdapter extends StubAdapter {
  constructor() {
    super("baidu", "Baidu Ads");
  }
}
