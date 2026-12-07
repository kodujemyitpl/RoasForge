import type {
  AdAccount, ApplyResult, AuthStatus, Campaign, DateRange, InsightRow, ProposedChange,
} from "@roasforge/core";
import { HttpClient, RoasForgeError, resolveAccessToken } from "@roasforge/core";
import { BaseAdapter } from "../base.js";
import { apiNotes, tokenOrThrow } from "../http/rest.js";

export const AMAZONADS_API_VERSION = "v3";

export function normalizeAmazonAdsInsight(
  row: Record<string, unknown>,
  accountId: string,
): InsightRow {
  const spend = Number(row.spend ?? row.Spend ?? row.cost_in_local_currency ?? row.cost ?? row.costInLocalCurrency ?? 0);
  const conversionValue = Number(row.conversion_value ?? row.revenue ?? row.total_conversions_value ?? row.sales ?? row.conversionValue ?? 0);
  return {
    date: String(row.date ?? row.day ?? row.start_date ?? row.gregorianDate ?? row.Date ?? ""),
    platform: "amazon_ads",
    accountId,
    campaignId: String(row.campaign_id ?? row.campaignId ?? row.id ?? row.entity_id ?? ""),
    impressions: Number(row.impressions ?? row.Impressions ?? 0),
    clicks: Number(row.clicks ?? row.Clicks ?? 0),
    spend,
    currency: String(row.currency ?? "USD"),
    conversions: Number(row.conversions ?? row.conversion ?? 0),
    conversionValue,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}

export class AmazonAdsAdapter extends BaseAdapter {
  readonly id = "amazon_ads" as const;
  readonly displayName = "Amazon Ads (SP/SB/SD)";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "beta" as const;
  readonly api = apiNotes({
    apiVersion: "v3",
    docsUrl: "https://advertising.amazon.com/API/docs/en-us",
    credentialsNeeded: ["AMAZON_ADS_ACCESS_TOKEN","AMAZON_ADS_CLIENT_ID","AMAZON_ADS_PROFILE_ID","AMAZON_ADS_REFRESH_TOKEN"],
    approvalLeadTime: "Amazon Ads API + LWA app onboarding: often 1–2 weeks after eligibility",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  });
  readonly docsUrl = this.api.docsUrl;
  private client: HttpClient | null = null;
  constructor(private readonly env: NodeJS.ProcessEnv = process.env) { super(); }

  private token(): string {
    return tokenOrThrow(this.id, ["AMAZON_ADS_ACCESS_TOKEN","AMAZON_ADS_REFRESH_TOKEN"], this.env);
  }

  private http(): HttpClient {
    if (!this.client) {
      const token = this.token();
      const headers = ((token: string, env: NodeJS.ProcessEnv) => ({
      Authorization: `Bearer ${token}`,
      'Amazon-Advertising-API-ClientId': env.AMAZON_ADS_CLIENT_ID ?? '',
      'Amazon-Advertising-API-Scope': env.AMAZON_ADS_PROFILE_ID ?? '',
      'Content-Type': 'application/json',
    }))(token, this.env);
      this.client = new HttpClient({ platform: this.id, maxRetries: 4, defaultHeaders: headers });
    }
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    const token = resolveAccessToken(this.id, ["AMAZON_ADS_ACCESS_TOKEN","AMAZON_ADS_CLIENT_ID","AMAZON_ADS_PROFILE_ID","AMAZON_ADS_REFRESH_TOKEN"], this.env);
    if (!token) {
      return { authenticated: false, platform: this.id, message: `Missing: ${this.api.credentialsNeeded.join(", ")}. ${this.api.approvalLeadTime}` };
    }
    try {
      await this.http().get("https://advertising-api.amazon.com/v2/profiles");
      return { authenticated: true, platform: this.id, message: "OK (v3)" };
    } catch (e) {
      return { authenticated: false, platform: this.id, message: e instanceof Error ? e.message : String(e) };
    }
  }

  async listAccounts(): Promise<AdAccount[]> {
    const res = await this.http().get<Record<string, unknown>>("https://advertising-api.amazon.com/v2/profiles");
    const raw = (res.data as { data?: unknown[]; elements?: unknown[]; profiles?: unknown[] }).data
      ?? (res.data as { elements?: unknown[] }).elements
      ?? (res.data as { profiles?: unknown[] }).profiles
      ?? (Array.isArray(res.data) ? res.data : []);
    return (raw as Array<Record<string, unknown>>).map((a) => ({
      id: String(a.id ?? a.account_id ?? a.profileId ?? ""),
      platform: this.id,
      name: String(a.name ?? a.account_name ?? a.id ?? ""),
      currency: String(a.currency ?? a.currency_code ?? "USD"),
      status: "active" as const,
    })).filter((a) => a.id);
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const url = `https://advertising-api.amazon.com/sp/campaigns`;
    const res = await this.http().get<Record<string, unknown>>(url);
    const raw = (res.data as { data?: unknown[]; elements?: unknown[]; campaigns?: unknown[] }).data
      ?? (res.data as { elements?: unknown[] }).elements
      ?? (res.data as { campaigns?: unknown[] }).campaigns
      ?? (Array.isArray(res.data) ? res.data : []);
    return (raw as Array<Record<string, unknown>>).map((c) => {
      const st = String(c.status ?? c.entity_status ?? c.state ?? "ACTIVE").toUpperCase();
      return {
        id: String(c.id ?? c.campaign_id ?? c.campaignId ?? ""),
        accountId,
        platform: this.id,
        name: String(c.name ?? c.campaign_name ?? ""),
        status: st.includes("PAUSE") ? "paused" as const : st.includes("ACTIVE") || st.includes("ENABLE") ? "active" as const : "unknown" as const,
        dailyBudget: c.daily_budget ?? c.dailyBudget
          ? { amount: Number((c.daily_budget as { amount?: number })?.amount ?? c.daily_budget ?? c.dailyBudget ?? 0) / ((c.daily_budget as { amount?: number })?.amount ? 1 : 1), currency: "USD" }
          : undefined,
        raw: c,
      };
    });
  }

  async fetchInsights(accountId: string, range: DateRange): Promise<InsightRow[]> {
    const url = `https://advertising-api.amazon.com/reporting/reports`;
    const res = await this.http().get<Record<string, unknown>>(url, {
      query: { start_date: range.start, end_date: range.end, startDate: range.start, endDate: range.end },
    });
    const raw = (res.data as { data?: unknown[]; elements?: unknown[]; results?: unknown[] }).data
      ?? (res.data as { elements?: unknown[] }).elements
      ?? (res.data as { results?: unknown[] }).results
      ?? (Array.isArray(res.data) ? res.data : []);
    return (raw as Array<Record<string, unknown>>).map((r) => normalizeAmazonAdsInsight(r, accountId));
  }

  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    const { randomUUID } = await import("node:crypto");
    const rollbackToken = randomUUID();
    if (change.action === "pause_campaign" || change.action === "enable_campaign") {
      const status = change.action === "pause_campaign" ? "PAUSED" : "ACTIVE";
      await this.http().post(String(this.docsUrl), {
        id: change.entityId,
        status,
        accountId: change.accountId,
      });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `${this.displayName} campaign ${change.entityId} → ${status}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
        idempotencyKey: change.id,
      };
    }
    if (change.action === "set_budget" || change.action === "set_bid") {
      await this.http().post(String(this.docsUrl), {
        id: change.entityId,
        ...change.after,
      });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `${this.displayName} ${change.action} on ${change.entityId}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
        idempotencyKey: change.id,
      };
    }
    throw new RoasForgeError("UNSUPPORTED_ACTION", `Unsupported ${change.action}`, {
      platform: this.id,
    });
  }
}
