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
import { TikTokAdsClient, normalizeTikTokInsight } from "./client.js";
import { randomUUID } from "node:crypto";

export class TikTokAdsAdapter extends BaseAdapter {
  readonly id = "tiktok_ads" as const;
  readonly displayName = "TikTok Ads";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "stable" as const;
  readonly api = {
    apiVersion: "v1.3",
    docsUrl: "https://business-api.tiktok.com/portal/docs/api-reference/v1.3",
    credentialsNeeded: ["TIKTOK_ACCESS_TOKEN","TIKTOK_APP_ID/SECRET","TIKTOK_ADVERTISER_ID"],
    approvalLeadTime: "TikTok developer app + advertiser grant: days",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  };
  readonly docsUrl = "https://business-api.tiktok.com/portal/docs/api-reference/v1.3";

  private client: TikTokAdsClient | null = null;

  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {
    super();
  }

  private getClient(): TikTokAdsClient {
    if (this.client) return this.client;
    const accessToken = this.env.TIKTOK_ACCESS_TOKEN;
    if (!accessToken) throw new Error("Missing TIKTOK_ACCESS_TOKEN");
    this.client = new TikTokAdsClient({ accessToken });
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    if (!this.env.TIKTOK_ACCESS_TOKEN) {
      return {
        authenticated: false,
        platform: this.id,
        message: "TIKTOK_ACCESS_TOKEN not set",
      };
    }
    return {
      authenticated: true,
      platform: this.id,
      message: "Token present. Use listAccounts / advertiser_id to verify.",
    };
  }

  async listAccounts(): Promise<AdAccount[]> {
    const advertiserId = this.env.TIKTOK_ADVERTISER_ID;
    if (!advertiserId) return [];
    return [
      {
        id: advertiserId,
        platform: this.id,
        name: `TikTok Advertiser ${advertiserId}`,
        currency: "USD",
        status: "active",
      },
    ];
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const client = this.getClient();
    const data = await client.get<{
      list: Array<{
        campaign_id: string;
        campaign_name: string;
        operation_status: string;
        budget?: number;
        objective_type?: string;
      }>;
    }>("campaign/get/", {
      advertiser_id: accountId,
      page_size: "1000",
    });
    return (data.list ?? []).map((c) => ({
      id: c.campaign_id,
      accountId,
      platform: this.id,
      name: c.campaign_name,
      status:
        c.operation_status === "ENABLE" || c.operation_status === "STATUS_ENABLE"
          ? "active"
          : c.operation_status?.includes("DISABLE") ||
              c.operation_status?.includes("PAUSE")
            ? "paused"
            : "unknown",
      objective: c.objective_type,
      dailyBudget:
        c.budget != null ? { amount: c.budget, currency: "USD" } : undefined,
      raw: c,
    }));
  }

  async fetchInsights(
    accountId: string,
    range: DateRange,
  ): Promise<InsightRow[]> {
    const client = this.getClient();
    const data = await client.get<{
      list: Array<Record<string, unknown>>;
    }>("report/integrated/get/", {
      advertiser_id: accountId,
      report_type: "BASIC",
      data_level: "AUCTION_CAMPAIGN",
      dimensions: JSON.stringify(["campaign_id", "stat_time_day"]),
      metrics: JSON.stringify([
        "spend",
        "impressions",
        "clicks",
        "ctr",
        "cpc",
        "conversion",
        "total_complete_payment_rate",
      ]),
      start_date: range.start,
      end_date: range.end,
      page_size: "1000",
    });
    return (data.list ?? []).map((row) => normalizeTikTokInsight(row, accountId));
  }

  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    const client = this.getClient();
    const rollbackToken = randomUUID();
    if (change.action === "pause_campaign" || change.action === "enable_campaign") {
      const optStatus =
        change.action === "pause_campaign" ? "DISABLE" : "ENABLE";
      await client.post("campaign/status/update/", {
        advertiser_id: change.accountId,
        campaign_ids: [change.entityId],
        opt_status: optStatus,
      });
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `TikTok campaign ${change.entityId} → ${optStatus}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    return {
      changeId: change.id,
      success: false,
      dryRun: false,
      message: `Unsupported TikTok action: ${change.action}`,
    };
  }
}

export { TikTokAdsClient, normalizeTikTokInsight };
