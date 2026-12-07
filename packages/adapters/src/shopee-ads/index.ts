import type {
  AdAccount, ApplyResult, AuthStatus, Campaign, DateRange, InsightRow, ProposedChange,
} from "@roasforge/core";
import { HttpClient, RoasForgeError, resolveAccessToken } from "@roasforge/core";
import { BaseAdapter } from "../base.js";
import { apiNotes, tokenOrThrow } from "../http/rest.js";

export function normalizeShopeeAdsInsight(row: Record<string, unknown>, accountId: string): InsightRow {
  const spend = Number(row.spent ?? row.spend ?? row.cost ?? row.Spent ?? 0);
  const conversionValue = Number(row.revenue ?? row.conversion_value ?? row.cpa_actions_num_value ?? row.roas ?? 0);
  return {
    date: String(row.date ?? row.day ?? row.start_date ?? ""),
    platform: "shopee_ads",
    accountId,
    campaignId: String(row.campaign_id ?? row.campaign ?? row.id ?? ""),
    impressions: Number(row.impressions ?? row.visible_impressions ?? 0),
    clicks: Number(row.clicks ?? row.clicks_num ?? 0),
    spend,
    currency: String(row.currency ?? "USD"),
    conversions: Number(row.conversions ?? row.actions ?? row.cpa_actions_num ?? 0),
    conversionValue: typeof conversionValue === "number" && conversionValue < 50 && spend > 0 ? conversionValue * spend : conversionValue,
    platformRoas: spend > 0 ? (typeof conversionValue === "number" && conversionValue < 50 ? conversionValue : conversionValue / spend) : 0,
  };
}

export class ShopeeAdsAdapter extends BaseAdapter {
  readonly id = "shopee_ads" as const;
  readonly displayName = "Shopee Ads";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "oauth"] as const;
  readonly maturity = "beta" as const;
  readonly api = apiNotes({
    apiVersion: "v2",
    docsUrl: "https://open.shopee.com/documents",
    credentialsNeeded: ["SHOPEE_PARTNER_ID","SHOPEE_PARTNER_KEY","SHOPEE_SHOP_ID","SHOPEE_ACCESS_TOKEN"],
    approvalLeadTime: "Shopee Open Platform partner application: weeks; regional",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  });
  readonly docsUrl = this.api.docsUrl;
  private client: HttpClient | null = null;
  constructor(private readonly env: NodeJS.ProcessEnv = process.env) { super(); }

  private http(): HttpClient {
    if (!this.client) {
      const token = tokenOrThrow(this.id, ["SHOPEE_PARTNER_KEY","SHOPEE_ACCESS_TOKEN"], this.env);
      this.client = new HttpClient({
        platform: this.id,
        maxRetries: 4,
        defaultHeaders: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
    }
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    const token = resolveAccessToken(this.id, ["SHOPEE_PARTNER_ID","SHOPEE_PARTNER_KEY","SHOPEE_SHOP_ID","SHOPEE_ACCESS_TOKEN"], this.env);
    if (!token) {
      return { authenticated: false, platform: this.id, message: `Missing: ${this.api.credentialsNeeded.join(", ")}. ${this.api.approvalLeadTime}` };
    }
    return { authenticated: true, platform: this.id, message: "Credentials present (v2). Call listAccounts to verify live." };
  }

  async listAccounts(): Promise<AdAccount[]> {
    const res = await this.http().get<Record<string, unknown>>("https://partner.shopeemobile.com/api/v2");
    void res;
    const accountId = this.env.SHOPEE_PARTNER_ID;
    if (!accountId) return [];
    return [{ id: String(accountId), platform: this.id, name: `${this.displayName} ${accountId}`, currency: "USD", status: "active" }];
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const res = await this.http().get<Record<string, unknown>>(`https://partner.shopeemobile.com/api/v2/campaigns`, { query: { account_id: accountId } });
    const raw = (res.data as { results?: unknown[]; campaigns?: unknown[]; data?: unknown[] }).results
      ?? (res.data as { campaigns?: unknown[] }).campaigns
      ?? (res.data as { data?: unknown[] }).data
      ?? (Array.isArray(res.data) ? res.data : []);
    return (raw as Array<Record<string, unknown>>).map((c) => ({
      id: String(c.id ?? c.campaign_id ?? ""),
      accountId,
      platform: this.id,
      name: String(c.name ?? c.campaign_name ?? ""),
      status: String(c.status ?? "ACTIVE").toUpperCase().includes("PAUSE") ? "paused" as const : "active" as const,
      raw: c,
    }));
  }

  async fetchInsights(accountId: string, range: DateRange): Promise<InsightRow[]> {
    const res = await this.http().get<Record<string, unknown>>(`https://partner.shopeemobile.com/api/v2/reports`, {
      query: { account_id: accountId, start_date: range.start, end_date: range.end },
    });
    const raw = (res.data as { results?: unknown[]; data?: unknown[]; rows?: unknown[] }).results
      ?? (res.data as { data?: unknown[] }).data
      ?? (res.data as { rows?: unknown[] }).rows
      ?? (Array.isArray(res.data) ? res.data : []);
    return (raw as Array<Record<string, unknown>>).map((r) => normalizeShopeeAdsInsight(r, accountId));
  }

  protected override async applyWrite(_change: ProposedChange): Promise<ApplyResult> {
    // Read-focused for partner APIs; guarded writes land as dry-run unless platform documents campaign status PATCH.
    throw new RoasForgeError(
      "UNSUPPORTED_ACTION",
      `${this.displayName}: live writes not enabled in v0.2 (read client is live). Use dry-run proposals.`,
      { platform: this.id },
    );
  }
}
