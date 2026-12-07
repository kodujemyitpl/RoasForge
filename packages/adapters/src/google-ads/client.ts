/**
 * Minimal Google Ads API REST client (official REST shape).
 * Docs: https://developers.google.com/google-ads/api/rest/overview
 * Uses searchStream-compatible GAQL queries. No third-party SDK copied.
 */

export interface GoogleAdsCredentials {
  developerToken: string;
  accessToken: string;
  loginCustomerId?: string;
}

export interface GoogleAdsSearchResult {
  results?: Array<Record<string, unknown>>;
  fieldMask?: string;
  requestId?: string;
}

export class GoogleAdsClient {
  constructor(
    private readonly creds: GoogleAdsCredentials,
    private readonly apiVersion = "v18",
  ) {}

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      Authorization: `Bearer ${this.creds.accessToken}`,
      "developer-token": this.creds.developerToken,
      "Content-Type": "application/json",
    };
    if (this.creds.loginCustomerId) {
      h["login-customer-id"] = this.creds.loginCustomerId.replace(/-/g, "");
    }
    return h;
  }

  async search(customerId: string, query: string): Promise<GoogleAdsSearchResult> {
    const cid = customerId.replace(/-/g, "");
    const url = `https://googleads.googleapis.com/${this.apiVersion}/customers/${cid}/googleAds:search`;
    const res = await fetch(url, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ query }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Google Ads API ${res.status}: ${body}`);
    }
    return (await res.json()) as GoogleAdsSearchResult;
  }

  async mutate(
    customerId: string,
    operations: unknown[],
    validateOnly = true,
  ): Promise<unknown> {
    const cid = customerId.replace(/-/g, "");
    const url = `https://googleads.googleapis.com/${this.apiVersion}/customers/${cid}/googleAds:mutate`;
    const res = await fetch(url, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ mutateOperations: operations, validateOnly }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Google Ads mutate ${res.status}: ${body}`);
    }
    return res.json();
  }
}

export function normalizeGoogleInsight(row: Record<string, unknown>, accountId: string) {
  const campaign = (row.campaign ?? {}) as Record<string, unknown>;
  const metrics = (row.metrics ?? {}) as Record<string, unknown>;
  const segments = (row.segments ?? {}) as Record<string, unknown>;
  const costMicros = Number(metrics.costMicros ?? 0);
  const convValue = Number(metrics.conversionsValue ?? 0);
  const spend = costMicros / 1_000_000;
  return {
    date: String(segments.date ?? ""),
    platform: "google_ads" as const,
    accountId,
    campaignId: String(campaign.id ?? ""),
    impressions: Number(metrics.impressions ?? 0),
    clicks: Number(metrics.clicks ?? 0),
    spend,
    currency: "USD",
    conversions: Number(metrics.conversions ?? 0),
    conversionValue: convValue,
    ctr: Number(metrics.ctr ?? 0),
    cpc: Number(metrics.averageCpc ?? 0) / 1_000_000,
    platformRoas: spend > 0 ? convValue / spend : 0,
  };
}
