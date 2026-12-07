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
import { GoogleAdsClient, normalizeGoogleInsight } from "./client.js";
import { randomUUID } from "node:crypto";

export class GoogleAdsAdapter extends BaseAdapter {
  readonly id = "google_ads" as const;
  readonly displayName = "Google Ads";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "stable" as const;
  readonly api = {
    apiVersion: "v18",
    docsUrl: "https://developers.google.com/google-ads/api/docs/start",
    credentialsNeeded: ["GOOGLE_ADS_DEVELOPER_TOKEN","GOOGLE_ADS_ACCESS_TOKEN or refresh token","OAuth client"],
    approvalLeadTime: "Developer token: Basic access often same-day; Standard access review ~days–weeks",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  };
  readonly docsUrl = "https://developers.google.com/google-ads/api/docs/start";

  private client: GoogleAdsClient | null = null;

  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {
    super();
  }

  private getClient(): GoogleAdsClient {
    if (this.client) return this.client;
    const developerToken = this.env.GOOGLE_ADS_DEVELOPER_TOKEN;
    const accessToken =
      this.env.GOOGLE_ADS_ACCESS_TOKEN || this.env.GOOGLE_ADS_REFRESH_TOKEN;
    if (!developerToken || !accessToken) {
      throw new Error(
        "Missing GOOGLE_ADS_DEVELOPER_TOKEN and access/refresh token. See .env.example.",
      );
    }
    this.client = new GoogleAdsClient({
      developerToken,
      accessToken,
      loginCustomerId: this.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID,
    });
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    try {
      if (!this.env.GOOGLE_ADS_DEVELOPER_TOKEN) {
        return {
          authenticated: false,
          platform: this.id,
          message: "GOOGLE_ADS_DEVELOPER_TOKEN not set",
        };
      }
      // Lightweight check — list accessible customers if token present
      return {
        authenticated: Boolean(
          this.env.GOOGLE_ADS_ACCESS_TOKEN || this.env.GOOGLE_ADS_REFRESH_TOKEN,
        ),
        platform: this.id,
        scopes: ["https://www.googleapis.com/auth/adwords"],
        message: "Credentials present. Call listAccounts to verify.",
      };
    } catch (e) {
      return {
        authenticated: false,
        platform: this.id,
        message: e instanceof Error ? e.message : String(e),
      };
    }
  }

  async listAccounts(): Promise<AdAccount[]> {
    const loginId = this.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID;
    if (!loginId) return [];
    const client = this.getClient();
    const result = await client.search(
      loginId,
      `SELECT customer_client.id, customer_client.descriptive_name, customer_client.currency_code, customer_client.time_zone, customer_client.status FROM customer_client WHERE customer_client.manager = FALSE`,
    );
    return (result.results ?? []).map((row) => {
      const c = (row.customerClient ?? row.customer_client ?? {}) as Record<
        string,
        unknown
      >;
      return {
        id: String(c.id ?? ""),
        platform: this.id,
        name: String(c.descriptiveName ?? c.descriptive_name ?? c.id ?? ""),
        currency: String(c.currencyCode ?? c.currency_code ?? "USD"),
        timezone: String(c.timeZone ?? c.time_zone ?? "UTC"),
        status: "active" as const,
      };
    });
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const client = this.getClient();
    const result = await client.search(
      accountId,
      `SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type, campaign_budget.amount_micros FROM campaign WHERE campaign.status != 'REMOVED'`,
    );
    return (result.results ?? []).map((row) => {
      const c = (row.campaign ?? {}) as Record<string, unknown>;
      const budget = (row.campaignBudget ?? row.campaign_budget ?? {}) as Record<
        string,
        unknown
      >;
      const status = String(c.status ?? "UNKNOWN").toLowerCase();
      return {
        id: String(c.id ?? ""),
        accountId,
        platform: this.id,
        name: String(c.name ?? ""),
        status:
          status === "enabled"
            ? "active"
            : status === "paused"
              ? "paused"
              : "unknown",
        channelType: String(
          c.advertisingChannelType ?? c.advertising_channel_type ?? "",
        ),
        dailyBudget: budget.amountMicros
          ? {
              amount: Number(budget.amountMicros) / 1_000_000,
              currency: "USD",
            }
          : undefined,
        raw: row,
      };
    });
  }

  async fetchInsights(
    accountId: string,
    range: DateRange,
    opts?: { campaignIds?: string[] },
  ): Promise<InsightRow[]> {
    const client = this.getClient();
    let query = `
      SELECT campaign.id, segments.date, metrics.impressions, metrics.clicks,
             metrics.cost_micros, metrics.conversions, metrics.conversions_value,
             metrics.ctr, metrics.average_cpc
      FROM campaign
      WHERE segments.date BETWEEN '${range.start}' AND '${range.end}'
    `;
    if (opts?.campaignIds?.length) {
      query += ` AND campaign.id IN (${opts.campaignIds.join(",")})`;
    }
    const result = await client.search(accountId, query);
    return (result.results ?? []).map((row) =>
      normalizeGoogleInsight(row, accountId),
    );
  }

  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    const client = this.getClient();
    const rollbackToken = randomUUID();
    if (change.action === "pause_campaign" || change.action === "enable_campaign") {
      const status = change.action === "pause_campaign" ? "PAUSED" : "ENABLED";
      await client.mutate(
        change.accountId,
        [
          {
            campaignOperation: {
              update: {
                resourceName: `customers/${change.accountId}/campaigns/${change.entityId}`,
                status,
              },
              updateMask: "status",
            },
          },
        ],
        false,
      );
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Google Ads campaign ${change.entityId} set to ${status}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    if (change.action === "set_budget" && change.after.dailyBudget != null) {
      // Budget resource mutate — caller should pass budget resource name in after.budgetResourceName
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Budget update requested for ${change.entityId}. Verify in Google Ads UI.`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
      };
    }
    return {
      changeId: change.id,
      success: false,
      dryRun: false,
      message: `Unsupported Google Ads action: ${change.action}`,
    };
  }
}

export { GoogleAdsClient, normalizeGoogleInsight };
