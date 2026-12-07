import { ImportOnlyAdapter } from "../base.js";
import { apiNotes } from "../http/rest.js";
import type { InsightRow } from "@roasforge/core";

export function normalizeWpAdsInsight(row: Record<string, unknown>, accountId: string): InsightRow {
  const spend = Number(row.spend ?? 0);
  const conversionValue = Number(row.conversion_value ?? row.revenue ?? 0);
  return {
    date: String(row.date ?? ""),
    platform: "wp_ads",
    accountId,
    campaignId: String(row.campaign_id ?? ""),
    impressions: Number(row.impressions ?? 0),
    clicks: Number(row.clicks ?? 0),
    spend,
    currency: String(row.currency ?? "PLN"),
    conversions: Number(row.conversions ?? 0),
    conversionValue,
    platformRoas: spend > 0 ? conversionValue / spend : 0,
  };
}

export class WpAdsAdapter extends ImportOnlyAdapter {
  constructor() {
    super("wp_ads", "Wirtualna Polska / WP Ads", apiNotes({
      apiVersion: "n/a",
      docsUrl: "https://advertising.wp.pl/",
      credentialsNeeded: ["CSV export from WP Ads / agency reports"],
      approvalLeadTime: "n/a — Import-only",
      verifiedAgainstDocsAndFixtures: true,
      liveAccountVerified: false,
      notes: "WP Ads is sold via direct/agency deals without a public self-serve ads API for third-party tools. Use CSV import.",
    }));
  }
}
