import { StubAdapter } from "../base.js";

/** Yandex Direct — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class YandexDirectAdapter extends StubAdapter {
  constructor() {
    super("yandex_direct", "Yandex Direct");
  }
}
