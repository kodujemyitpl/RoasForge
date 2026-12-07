import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
} from "@roasforge/core";
import { ReadOnlyAdapter } from "../base.js";

/**
 * Microsoft Advertising (Bing Ads) — Tier 2 read-only adapter.
 * Request/response shapes follow official API docs; writes are TODO.
 * Docs: https://learn.microsoft.com/en-us/advertising/guides/
 */
export function normalizeMicrosoftAdsInsight(
  row: Record<string, unknown>,
  accountId: string,
): InsightRow {
  const spend = Number(row.spend ?? row.Spend ?? row.cost ?? row.Cost ?? 0);
  const conversionValue = Number(
    row.conversion_value ?? row.revenue ?? row.Revenue ?? row.conversionsValue ?? 0,
  );
  return {
    date: String(row.date ?? row.Date ?? row.time ?? row.GregorianDate ?? ""),
    platform: "microsoft_ads",
    accountId,
    campaignId: String(row.campaign_id ?? row.CampaignId ?? row.campaignId ?? row.id ?? ""),
    impressions: Number(row.impressions ?? row.Impressions ?? 0),
    clicks: Number(row.clicks ?? row.Clicks ?? 0),
    spend,
    currency: String(row.currency ?? "USD"),
    conversions: Number(row.conversions ?? row.Conversions ?? 0),
    conversionValue,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}

export class MicrosoftAdsAdapter extends ReadOnlyAdapter {
  readonly id = "microsoft_ads" as const;
  readonly displayName = "Microsoft Advertising (Bing Ads)";
  readonly docsUrl = "https://learn.microsoft.com/en-us/advertising/guides/";

  constructor(env: NodeJS.ProcessEnv = process.env) {
    super();
    void env; // reserved for OAuth / token wiring
  }

  async auth(): Promise<AuthStatus> {
    // Credential keys documented in .env.example — no network call without tokens
    return {
      authenticated: false,
      platform: this.id,
      message: "Microsoft Advertising (Bing Ads): configure credentials in .env then implement token exchange. Read path ready for API responses.",
    };
  }

  async listAccounts(): Promise<AdAccount[]> {
    return [];
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    void accountId;
    return [];
  }

  async fetchInsights(
    accountId: string,
    range: DateRange,
  ): Promise<InsightRow[]> {
    void range;
    // When wired, map official report rows through normalize*Insight
    void accountId;
    return [];
  }
}
