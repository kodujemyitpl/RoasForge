/**
 * TikTok Marketing API client (Business API v1.3).
 * Docs: https://business-api.tiktok.com/portal/docs/api-reference/v1.3
 */

export interface TikTokCredentials {
  accessToken: string;
}

export class TikTokAdsClient {
  constructor(private readonly creds: TikTokCredentials) {}

  private headers() {
    return {
      "Access-Token": this.creds.accessToken,
      "Content-Type": "application/json",
    };
  }

  async get<T = Record<string, unknown>>(
    path: string,
    params: Record<string, string> = {},
  ): Promise<T> {
    const u = new URL(`https://business-api.tiktok.com/open_api/v1.3/${path}`);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    const res = await fetch(u.toString(), { headers: this.headers() });
    if (!res.ok) throw new Error(`TikTok API ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as { code: number; message: string; data: T };
    if (json.code !== 0) {
      throw new Error(`TikTok API error ${json.code}: ${json.message}`);
    }
    return json.data;
  }

  async post<T = Record<string, unknown>>(
    path: string,
    body: Record<string, unknown>,
  ): Promise<T> {
    const res = await fetch(
      `https://business-api.tiktok.com/open_api/v1.3/${path}`,
      {
        method: "POST",
        headers: this.headers(),
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) throw new Error(`TikTok API POST ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as { code: number; message: string; data: T };
    if (json.code !== 0) {
      throw new Error(`TikTok API error ${json.code}: ${json.message}`);
    }
    return json.data;
  }
}

export function normalizeTikTokInsight(
  row: Record<string, unknown>,
  accountId: string,
) {
  const dimensions = (row.dimensions ?? {}) as Record<string, string>;
  const metrics = (row.metrics ?? row) as Record<string, string | number>;
  const spend = Number(metrics.spend ?? metrics.stat_cost ?? 0);
  const conversionValue = Number(
    metrics.total_complete_payment_rate ?? metrics.conversion_value ?? 0,
  );
  return {
    date: String(dimensions.stat_time_day ?? row.stat_time_day ?? ""),
    platform: "tiktok_ads" as const,
    accountId,
    campaignId: String(dimensions.campaign_id ?? row.campaign_id ?? ""),
    adSetId: dimensions.adgroup_id ? String(dimensions.adgroup_id) : undefined,
    adId: dimensions.ad_id ? String(dimensions.ad_id) : undefined,
    impressions: Number(metrics.impressions ?? metrics.show_cnt ?? 0),
    clicks: Number(metrics.clicks ?? metrics.click_cnt ?? 0),
    spend,
    currency: String(metrics.currency ?? "USD"),
    conversions: Number(metrics.conversions ?? metrics.conversion ?? 0),
    conversionValue,
    ctr: metrics.ctr != null ? Number(metrics.ctr) : undefined,
    cpc: metrics.cpc != null ? Number(metrics.cpc) : undefined,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}
