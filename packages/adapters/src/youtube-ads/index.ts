import type {
  ApplyResult, Campaign, DateRange, InsightRow, ProposedChange,
} from "@roasforge/core";
import { GoogleAdsAdapter, normalizeGoogleInsight } from "../google-ads/index.js";
import { BaseAdapter } from "../base.js";
import { apiNotes } from "../http/rest.js";

/** YouTube demand via Google Ads API v18 (VIDEO / Demand Gen). */
export function normalizeYoutubeAdsInsight(row: Record<string, unknown>, accountId: string): InsightRow {
  const base = normalizeGoogleInsight(row, accountId);
  return { ...base, platform: "youtube_ads" };
}

export class YoutubeAdsAdapter extends BaseAdapter {
  readonly id = "youtube_ads" as const;
  readonly displayName = "YouTube Ads (via Google Ads)";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "write", "oauth"] as const;
  readonly maturity = "beta" as const;
  readonly api = apiNotes({
    apiVersion: "v18",
    docsUrl: "https://developers.google.com/google-ads/api/docs/start",
    credentialsNeeded: ["GOOGLE_ADS_DEVELOPER_TOKEN","GOOGLE_ADS_ACCESS_TOKEN","GOOGLE_ADS_LOGIN_CUSTOMER_ID"],
    approvalLeadTime: "Same Google Ads developer token path (Basic same-day; Standard review days–weeks)",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
    notes: "Filters Google Ads campaigns where advertising_channel_type = VIDEO / Demand Gen YouTube",
  });
  readonly docsUrl = this.api.docsUrl;
  private readonly google: GoogleAdsAdapter;
  constructor(env: NodeJS.ProcessEnv = process.env) {
    super();
    this.google = new GoogleAdsAdapter(env);
  }
  auth() { return this.google.auth(); }
  listAccounts() { return this.google.listAccounts(); }
  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const all = await this.google.fetchCampaigns(accountId);
    return all
      .filter((c) => /video|demand|youtube/i.test(c.channelType ?? c.name))
      .map((c) => ({ ...c, platform: "youtube_ads" as const }));
  }
  async fetchInsights(accountId: string, range: DateRange): Promise<InsightRow[]> {
    const rows = await this.google.fetchInsights(accountId, range);
    return rows.map((r) => ({ ...r, platform: "youtube_ads" as const }));
  }
  protected override async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    return this.google.applyChange(change, { dryRun: false, approved: true, idempotencyKey: change.id });
  }
}
