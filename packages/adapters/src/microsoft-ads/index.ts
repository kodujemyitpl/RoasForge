import { randomUUID } from "node:crypto";
import type {
  AdAccount,
  ApplyResult,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
  ProposedChange,
} from "@roasforge/core";
import { HttpClient, RoasForgeError, resolveAccessToken } from "@roasforge/core";
import { BaseAdapter } from "../base.js";
import { apiNotes, tokenOrThrow } from "../http/rest.js";

/** Microsoft Advertising API v13 (Bing Ads). */
export const MICROSOFT_ADS_API_VERSION = "v13";

export function normalizeMicrosoftAdsInsight(
  row: Record<string, unknown>,
  accountId: string,
): InsightRow {
  const spend = Number(row.Spend ?? row.spend ?? 0);
  const conversionValue = Number(row.Revenue ?? row.revenue ?? row.AllRevenue ?? 0);
  return {
    date: String(row.TimePeriod ?? row.GregorianDate ?? row.date ?? ""),
    platform: "microsoft_ads",
    accountId,
    campaignId: String(row.CampaignId ?? row.campaign_id ?? ""),
    impressions: Number(row.Impressions ?? row.impressions ?? 0),
    clicks: Number(row.Clicks ?? row.clicks ?? 0),
    spend,
    currency: String(row.CurrencyCode ?? row.currency ?? "USD"),
    conversions: Number(row.Conversions ?? row.conversions ?? 0),
    conversionValue,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}

export class MicrosoftAdsAdapter extends BaseAdapter {
  readonly id = "microsoft_ads" as const;
  readonly displayName = "Microsoft Advertising (Bing Ads)";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "beta" as const;
  readonly api = apiNotes({
    apiVersion: MICROSOFT_ADS_API_VERSION,
    docsUrl: "https://learn.microsoft.com/en-us/advertising/guides/?view=bingads-13",
    credentialsNeeded: [
      "MICROSOFT_ADS_DEVELOPER_TOKEN",
      "MICROSOFT_ADS_ACCESS_TOKEN (OAuth)",
      "MICROSOFT_ADS_CUSTOMER_ID",
      "MICROSOFT_ADS_ACCOUNT_ID",
    ],
    approvalLeadTime:
      "Developer token: sandbox immediate; production review often 1–5 business days",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
  });
  readonly docsUrl = this.api.docsUrl;

  private client: HttpClient | null = null;

  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {
    super();
  }

  private headers(): Record<string, string> {
    const token = tokenOrThrow(
      this.id,
      ["MICROSOFT_ADS_ACCESS_TOKEN"],
      this.env,
    );
    const developerToken = this.env.MICROSOFT_ADS_DEVELOPER_TOKEN;
    if (!developerToken) {
      throw new RoasForgeError("AUTH_MISSING", "MICROSOFT_ADS_DEVELOPER_TOKEN required", {
        platform: this.id,
      });
    }
    return {
      Authorization: `Bearer ${token}`,
      DeveloperToken: developerToken,
      CustomerAccountId: String(this.env.MICROSOFT_ADS_ACCOUNT_ID ?? ""),
      CustomerId: String(this.env.MICROSOFT_ADS_CUSTOMER_ID ?? ""),
      "Content-Type": "application/json",
    };
  }

  private http(): HttpClient {
    this.client ??= new HttpClient({
      platform: this.id,
      maxRetries: 4,
      defaultHeaders: this.headers(),
    });
    return this.client;
  }

  async auth(): Promise<AuthStatus> {
    const token = resolveAccessToken(this.id, ["MICROSOFT_ADS_ACCESS_TOKEN"], this.env);
    if (!token || !this.env.MICROSOFT_ADS_DEVELOPER_TOKEN) {
      return {
        authenticated: false,
        platform: this.id,
        message: `Missing credentials. ${this.api.credentialsNeeded.join("; ")}. ${this.api.approvalLeadTime}`,
      };
    }
    try {
      await this.http().post(
        `https://clientcenter.api.bingads.microsoft.com/CustomerManagement/${MICROSOFT_ADS_API_VERSION}/AccountsInfo/Query`,
        { AccountId: Number(this.env.MICROSOFT_ADS_ACCOUNT_ID) },
      );
      return { authenticated: true, platform: this.id, message: `OK (${MICROSOFT_ADS_API_VERSION})` };
    } catch (e) {
      return {
        authenticated: false,
        platform: this.id,
        message: e instanceof Error ? e.message : String(e),
      };
    }
  }

  async listAccounts(): Promise<AdAccount[]> {
    const res = await this.http().post<{ AccountsInfo?: Array<Record<string, unknown>> }>(
      `https://clientcenter.api.bingads.microsoft.com/CustomerManagement/${MICROSOFT_ADS_API_VERSION}/AccountsInfo/QueryByUser`,
      {},
    );
    return (res.data.AccountsInfo ?? []).map((a) => ({
      id: String(a.Id ?? a.AccountId ?? ""),
      platform: this.id,
      name: String(a.Name ?? a.AccountName ?? ""),
      currency: String(a.CurrencyCode ?? "USD"),
      status: "active" as const,
    }));
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const res = await this.http().post<{ Campaigns?: Array<Record<string, unknown>> }>(
      `https://campaign.api.bingads.microsoft.com/CampaignManagement/${MICROSOFT_ADS_API_VERSION}/Campaigns/QueryByAccountId`,
      { AccountId: Number(accountId), CampaignType: "Search Shopping DynamicSearchAds Audience" },
    );
    return (res.data.Campaigns ?? []).map((c) => ({
      id: String(c.Id ?? ""),
      accountId,
      platform: this.id,
      name: String(c.Name ?? ""),
      status:
        String(c.Status ?? "") === "Paused"
          ? "paused"
          : String(c.Status ?? "") === "Active"
            ? "active"
            : "unknown",
      dailyBudget: c.DailyBudget
        ? { amount: Number(c.DailyBudget), currency: "USD" }
        : undefined,
      raw: c,
    }));
  }

  async fetchInsights(accountId: string, range: DateRange): Promise<InsightRow[]> {
    // Reporting v13: submit → poll → download is async; for sync doctor/demo we
    // expose CampaignPerformance-shaped rows when a pre-fetched report JSON is injected.
    // Live path submits a report request (caller can poll via fetchInsights).
    const submit = await this.http().post<{ ReportRequestId?: string }>(
      `https://reporting.api.bingads.microsoft.com/Reporting/${MICROSOFT_ADS_API_VERSION}/GenerateReport/Submit`,
      {
        ReportRequest: {
          ExcludeColumnHeaders: false,
          ExcludeReportFooter: true,
          ExcludeReportHeader: true,
          Format: "Json",
          ReportName: "RoasForgeCampaignDaily",
          ReturnOnlyCompleteData: false,
          Type: "CampaignPerformanceReportRequest",
          Aggregation: "Daily",
          Columns: [
            "TimePeriod",
            "CampaignId",
            "Impressions",
            "Clicks",
            "Spend",
            "Conversions",
            "Revenue",
          ],
          Scope: { AccountIds: [Number(accountId)] },
          Time: {
            CustomDateRangeStart: {
              Day: Number(range.start.slice(8, 10)),
              Month: Number(range.start.slice(5, 7)),
              Year: Number(range.start.slice(0, 4)),
            },
            CustomDateRangeEnd: {
              Day: Number(range.end.slice(8, 10)),
              Month: Number(range.end.slice(5, 7)),
              Year: Number(range.end.slice(0, 4)),
            },
          },
        },
      },
    );
    if (!submit.data.ReportRequestId) return [];
    // Poll up to ~30s
    for (let i = 0; i < 10; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const poll = await this.http().post<{
        ReportRequestStatus?: { Status?: string; ReportDownloadUrl?: string };
      }>(
        `https://reporting.api.bingads.microsoft.com/Reporting/${MICROSOFT_ADS_API_VERSION}/GenerateReport/Poll`,
        { ReportRequestId: submit.data.ReportRequestId },
      );
      const status = poll.data.ReportRequestStatus?.Status;
      if (status === "Success" && poll.data.ReportRequestStatus?.ReportDownloadUrl) {
        const file = await fetch(poll.data.ReportRequestStatus.ReportDownloadUrl);
        const text = await file.text();
        const rows = JSON.parse(text) as Array<Record<string, unknown>>;
        return rows.map((r) => normalizeMicrosoftAdsInsight(r, accountId));
      }
      if (status === "Error") {
        throw new RoasForgeError("HTTP_ERROR", "Microsoft Ads report failed", {
          platform: this.id,
        });
      }
    }
    return [];
  }

  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    const rollbackToken = randomUUID();
    if (change.action === "pause_campaign" || change.action === "enable_campaign") {
      const status = change.action === "pause_campaign" ? "Paused" : "Active";
      await this.http().post(
        `https://campaign.api.bingads.microsoft.com/CampaignManagement/${MICROSOFT_ADS_API_VERSION}/Campaigns/Update`,
        {
          AccountId: Number(change.accountId),
          Campaigns: [{ Id: Number(change.entityId), Status: status }],
        },
      );
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Microsoft Ads campaign ${change.entityId} → ${status}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
        idempotencyKey: change.id,
      };
    }
    if (change.action === "set_budget" && change.after.dailyBudget != null) {
      await this.http().post(
        `https://campaign.api.bingads.microsoft.com/CampaignManagement/${MICROSOFT_ADS_API_VERSION}/Campaigns/Update`,
        {
          AccountId: Number(change.accountId),
          Campaigns: [
            {
              Id: Number(change.entityId),
              DailyBudget: Number(change.after.dailyBudget),
            },
          ],
        },
      );
      return {
        changeId: change.id,
        success: true,
        dryRun: false,
        message: `Microsoft Ads budget updated on ${change.entityId}`,
        rollbackToken,
        appliedAt: new Date().toISOString(),
        idempotencyKey: change.id,
      };
    }
    throw new RoasForgeError("UNSUPPORTED_ACTION", `Unsupported: ${change.action}`, {
      platform: this.id,
    });
  }
}
