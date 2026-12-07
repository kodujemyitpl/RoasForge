import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
} from "@roasforge/core";
import { ReadOnlyAdapter } from "../base.js";

/**
 * Pinterest Ads — Tier 2 read-only adapter.
 * Request/response shapes follow official API docs; writes are TODO.
 * Docs: https://developers.pinterest.com/docs/api/v5/
 */
export function normalizePinterestAdsInsight(
  row: Record<string, unknown>,
  accountId: string,
): InsightRow {
  const spend = Number(row.spend ?? row.Spend ?? row.cost ?? row.Cost ?? 0);
  const conversionValue = Number(
    row.conversion_value ?? row.revenue ?? row.Revenue ?? row.conversionsValue ?? 0,
  );
  return {
    date: String(row.date ?? row.Date ?? row.time ?? row.GregorianDate ?? ""),
    platform: "pinterest_ads",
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

export class PinterestAdsAdapter extends ReadOnlyAdapter {
  readonly id = "pinterest_ads" as const;
  readonly displayName = "Pinterest Ads";
  readonly docsUrl = "https://developers.pinterest.com/docs/api/v5/";

  constructor(env: NodeJS.ProcessEnv = process.env) {
    super();
    void env; // reserved for OAuth / token wiring
  }

  async auth(): Promise<AuthStatus> {
    // Credential keys documented in .env.example — no network call without tokens
    return {
      authenticated: false,
      platform: this.id,
      message: "Pinterest Ads: configure credentials in .env then implement token exchange. Read path ready for API responses.",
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
