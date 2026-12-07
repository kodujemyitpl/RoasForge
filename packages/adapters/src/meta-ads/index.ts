import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
  ProposedChange,
  ApplyResult,
} from "@roasforge/core";
import { BaseAdapter } from "../base.js";
import { MetaAdsClient, normalizeMetaInsight } from "./client.js";
import { randomUUID } from "node:crypto";

export class MetaAdsAdapter extends BaseAdapter {
  readonly id = "meta_ads" as const;
  readonly displayName = "Meta Ads (Facebook Ads / Instagram Ads)";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "stable" as const;
  readonly api = {
    apiVersion: "v21.0",
    docsUrl: "https://developers.facebook.com/docs/marketing-api/",
    credentialsNeeded: ["META_ACCESS_TOKEN","META_APP_ID/SECRET for long-lived tokens","Ads Management permission"],
    approvalLeadTime: "App review for ads_management: typically days–weeks",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  };
  readonly docsUrl = "https://developers.facebook.com/docs/marketing-api/";

  private client: MetaAdsClient | null = null;

  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {
    super();
  }

  private getClient(): MetaAdsClient {
    if (this.client) return this.client;
    const accessToken = this.env.META_ACCESS_TOKEN;
    if (!accessToken) throw new Error("Missing META_ACCESS_TOKEN");
    this.client = new MetaAdsClient({ accessToken });
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    if (!this.env.META_ACCESS_TOKEN) {
      return {
        authenticated: false,
        platform: this.id,
        message: "META_ACCESS_TOKEN not set",
      };
    }
    try {
      const client = this.getClient();
      await client.get("me", { fields: "id,name" });
      return { authenticated: true, platform: this.id, message: "OK" };
    } catch (e) {
      return {
        authenticated: false,
        platform: this.id,
        message: e instanceof Error ? e.message : String(e),
      };
    }
  }

  async listAccounts(): Promise<AdAccount[]> {
    const client = this.getClient();
    const data = await client.get<{
      data: Array<{
        id: string;
        name: string;
        currency: string;
        timezone_name?: string;
        account_status?: number;
      }>;
    }>("me/adaccounts", {
      fields: "id,name,currency,timezone_name,account_status",
    });
    return (data.data ?? []).map((a) => ({
      id: a.id,
      platform: this.id,
      name: a.name,
      currency: a.currency || "USD",
      timezone: a.timezone_name,
      status: a.account_status === 1 ? "active" : "paused",
    }));
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const client = this.getClient();
    const act = accountId.startsWith("act_") ? accountId : `act_${accountId}`;
    const data = await client.get<{
      data: Array<{
        id: string;
        name: string;
        status: string;
        objective?: string;
        daily_budget?: string;
      }>;
    }>(`${act}/campaigns`, {
      fields: "id,name,status,objective,daily_budget",
      limit: "500",
    });
    return (data.data ?? []).map((c) => ({
      id: c.id,
      accountId,
      platform: this.id,
      name: c.name,
      status:
        c.status === "ACTIVE"
          ? "active"
          : c.status === "PAUSED"
            ? "paused"
            : "unknown",
      objective: c.objective,
      dailyBudget: c.daily_budget
        ? { amount: Number(c.daily_budget) / 100, currency: "USD" }
        : undefined,
      raw: c,
    }));
  }

  async fetchInsights(
    accountId: string,
    range: DateRange,
    opts?: { level?: "account" | "campaign" | "adset" | "ad" },
  ): Promise<InsightRow[]> {
    const client = this.getClient();
    const act = accountId.startsWith("act_") ? accountId : `act_${accountId}`;
    const level = opts?.level ?? "campaign";
    const data = await client.get<{ data: Array<Record<string, unknown>> }>(
      `${act}/insights`,
      {
        level,
        time_increment: "1",
        time_range: JSON.stringify({ since: range.start, until: range.end }),
        fields:
          "campaign_id,adset_id,ad_id,impressions,clicks,spend,ctr,cpc,cpm,reach,frequency,actions,action_values,date_start,date_stop,account_currency",
        limit: "500",
      },
    );
    return (data.data ?? []).map((row) => normalizeMetaInsight(row, accountId));
  }

  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    const client = this.getClient();
    const rollbackToken = randomUUID();
    if (change.action === "pause_campaign" || change.action === "enable_campaign") {
      const status = change.action === "pause_campaign" ? "PAUSED" : "ACTIVE";
      await client.post(change.entityId, { status });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Meta campaign ${change.entityId} → ${status}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    if (change.action === "set_budget" && change.after.dailyBudget != null) {
      const dailyBudget = Math.round(Number(change.after.dailyBudget) * 100);
      await client.post(change.entityId, { daily_budget: dailyBudget });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Meta budget updated on ${change.entityId}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    if (change.action === "pause_ad") {
      await client.post(change.entityId, { status: "PAUSED" });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Meta ad ${change.entityId} paused`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    return {
      changeId: change.id,
      success: false,
      dryRun: false,
      message: `Unsupported Meta action: ${change.action}`,
    };
  }
}

export { MetaAdsClient, normalizeMetaInsight };
