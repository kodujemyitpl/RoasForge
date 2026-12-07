import { StubAdapter } from "../base.js";

/** Spotify Ads — Tier 3 stub. CSV import supported via the generic CSV adapter. */
export class SpotifyAdsAdapter extends StubAdapter {
  constructor() {
    super("spotify_ads", "Spotify Ads");
  }
}
