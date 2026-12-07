import { ImportOnlyAdapter } from "../base.js";
import { apiNotes } from "../http/rest.js";
import type { InsightRow } from "@roasforge/core";

export function normalizeCeneoInsight(row: Record<string, unknown>, accountId: string): InsightRow {
  const spend = Number(row.spend ?? 0);
  const conversionValue = Number(row.conversion_value ?? row.revenue ?? 0);
  return {
    date: String(row.date ?? ""),
    platform: "ceneo",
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

export class CeneoAdapter extends ImportOnlyAdapter {
  constructor() {
    super("ceneo", "Ceneo Ads", apiNotes({
      apiVersion: "n/a",
      docsUrl: "https://www.ceneo.pl/",
      credentialsNeeded: ["CSV export from Ceneo UI"],
      approvalLeadTime: "n/a — Import-only",
      verifiedAgainstDocsAndFixtures: true,
      liveAccountVerified: false,
      notes: "Ceneo does not provide a documented public ads management API for third-party automation. Use CSV/report export import.",
    }));
  }
}
