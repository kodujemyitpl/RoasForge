import { readFileSync } from "node:fs";
import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
  PlatformId,
} from "@roasforge/core";
import { PlatformId as PlatformIdSchema } from "@roasforge/core";
import { BaseAdapter } from "../base.js";

/**
 * Generic CSV / Sheets adapter for any channel.
 * Expected columns (header row):
 * date,platform,account_id,campaign_id,impressions,clicks,spend,currency,conversions,conversion_value
 */
export function parseInsightsCsv(text: string, defaultPlatform: PlatformId = "csv"): InsightRow[] {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
  const idx = (name: string) => headers.indexOf(name);

  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const platformRaw = cols[idx("platform")] || defaultPlatform;
    const platform = PlatformIdSchema.safeParse(platformRaw);
    const spend = Number(cols[idx("spend")] ?? 0);
    const conversionValue = Number(cols[idx("conversion_value")] ?? 0);
    return {
      date: cols[idx("date")] ?? "",
      platform: platform.success ? platform.data : defaultPlatform,
      accountId: cols[idx("account_id")] ?? "csv-account",
      campaignId: cols[idx("campaign_id")] || undefined,
      impressions: Number(cols[idx("impressions")] ?? 0),
      clicks: Number(cols[idx("clicks")] ?? 0),
      spend,
      currency: cols[idx("currency")] || "USD",
      conversions: Number(cols[idx("conversions")] ?? 0),
      conversionValue,
      platformRoas: spend > 0 ? conversionValue / spend : 0,
    };
  });
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

export class CsvAdsAdapter extends BaseAdapter {
  readonly id = "csv" as const;
  readonly displayName = "CSV / Google Sheets (any channel)";
  readonly tier = "csv" as const;
  readonly capabilities = ["read", "csv_import"] as const;
  readonly maturity = "stable" as const;
  readonly api = {
    apiVersion: "n/a",
    docsUrl: "https://github.com/kodujemyitpl/RoasForge",
    credentialsNeeded: ["CSV file path"],
    approvalLeadTime: "n/a",
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
    notes: "Works for any channel including Import-only platforms.",
  };

  constructor(private readonly filePath?: string) {
    super();
  }

  async auth(): Promise<AuthStatus> {
    return {
      authenticated: Boolean(this.filePath),
      platform: this.id,
      message: this.filePath
        ? `Ready to import ${this.filePath}`
        : "Pass a CSV path to import insights from any ad channel.",
    };
  }

  async listAccounts(): Promise<AdAccount[]> {
    const rows = await this.fetchInsights("csv-account", {
      start: "1970-01-01",
      end: "2100-01-01",
    });
    const ids = [...new Set(rows.map((r) => r.accountId))];
    return ids.map((id) => ({
      id,
      platform: this.id,
      name: `CSV account ${id}`,
      currency: rows[0]?.currency ?? "USD",
      status: "active" as const,
    }));
  }

  async fetchCampaigns(accountId: string): Promise<Campaign[]> {
    const rows = await this.fetchInsights(accountId, {
      start: "1970-01-01",
      end: "2100-01-01",
    });
    const ids = [...new Set(rows.map((r) => r.campaignId).filter(Boolean))] as string[];
    return ids.map((id) => ({
      id,
      accountId,
      platform: this.id,
      name: id,
      status: "active" as const,
    }));
  }

  async fetchInsights(
    accountId: string,
    range: DateRange,
  ): Promise<InsightRow[]> {
    if (!this.filePath) return [];
    const text = readFileSync(this.filePath, "utf8");
    return parseInsightsCsv(text).filter(
      (r) =>
        r.accountId === accountId &&
        r.date >= range.start &&
        r.date <= range.end,
    );
  }
}
