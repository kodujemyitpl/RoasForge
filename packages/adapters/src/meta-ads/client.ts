/**
 * Meta Marketing API Graph client (Facebook Ads / Instagram Ads).
 * Docs: https://developers.facebook.com/docs/marketing-api/
 * Original REST wrappers — no SDK code copied.
 */

export interface MetaCredentials {
  accessToken: string;
  apiVersion?: string;
}

export class MetaAdsClient {
  private readonly version: string;

  constructor(private readonly creds: MetaCredentials) {
    this.version = creds.apiVersion ?? "v21.0";
  }

  private url(path: string, params: Record<string, string> = {}) {
    const u = new URL(`https://graph.facebook.com/${this.version}/${path}`);
    u.searchParams.set("access_token", this.creds.accessToken);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    return u.toString();
  }

  async get<T = Record<string, unknown>>(
    path: string,
    params: Record<string, string> = {},
  ): Promise<T> {
    const res = await fetch(this.url(path, params));
    if (!res.ok) {
      throw new Error(`Meta API ${res.status}: ${await res.text()}`);
    }
    return (await res.json()) as T;
  }

  async post<T = Record<string, unknown>>(
    path: string,
    body: Record<string, unknown>,
  ): Promise<T> {
    const res = await fetch(this.url(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Meta API POST ${res.status}: ${await res.text()}`);
    }
    return (await res.json()) as T;
  }
}

export function normalizeMetaInsight(
  row: Record<string, unknown>,
  accountId: string,
) {
  const spend = Number(row.spend ?? 0);
  const actionValues = row.action_values as
    | Array<{ action_type: string; value: string }>
    | undefined;
  const purchaseRoas = row.purchase_roas as Array<{ value: string }> | undefined;
  const conversionValue = Number(
    actionValues?.find(
      (a) =>
        a.action_type === "omni_purchase" ||
        a.action_type === "purchase" ||
        a.action_type === "offsite_conversion.fb_pixel_purchase",
    )?.value ??
      purchaseRoas?.[0]?.value ??
      0,
  );
  const conversions = Number(
    (row.actions as Array<{ action_type: string; value: string }> | undefined)?.find(
      (a) =>
        a.action_type === "omni_purchase" ||
        a.action_type === "purchase" ||
        a.action_type === "offsite_conversion.fb_pixel_purchase",
    )?.value ?? 0,
  );
  return {
    date: String(row.date_start ?? row.date_stop ?? ""),
    platform: "meta_ads" as const,
    accountId,
    campaignId: String(row.campaign_id ?? ""),
    adSetId: row.adset_id ? String(row.adset_id) : undefined,
    adId: row.ad_id ? String(row.ad_id) : undefined,
    impressions: Number(row.impressions ?? 0),
    clicks: Number(row.clicks ?? 0),
    spend,
    currency: String(row.account_currency ?? "USD"),
    conversions,
    conversionValue,
    reach: row.reach != null ? Number(row.reach) : undefined,
    frequency: row.frequency != null ? Number(row.frequency) : undefined,
    ctr: row.ctr != null ? Number(row.ctr) / 100 : undefined,
    cpc: row.cpc != null ? Number(row.cpc) : undefined,
    cpm: row.cpm != null ? Number(row.cpm) : undefined,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}
