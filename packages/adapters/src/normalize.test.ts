import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normalizeGoogleInsight } from "./google-ads/client.js";
import { normalizeMetaInsight } from "./meta-ads/client.js";
import { normalizeTikTokInsight } from "./tiktok-ads/client.js";
import { normalizeMicrosoftAdsInsight } from "./microsoft-ads/index.js";
import { parseInsightsCsv } from "./csv/index.js";
import { listAdapters } from "./registry.js";

const here = dirname(fileURLToPath(import.meta.url));
const load = (name: string) =>
  JSON.parse(readFileSync(join(here, "fixtures", name), "utf8")) as Record<
    string,
    unknown
  >;

describe("adapter normalization fixtures", () => {
  it("normalizes Google Ads insight rows", () => {
    const row = normalizeGoogleInsight(load("google-insight.json"), "cust-1");
    expect(row.platform).toBe("google_ads");
    expect(row.spend).toBeCloseTo(25);
    expect(row.conversions).toBe(3);
    expect(row.conversionValue).toBe(180);
    expect(row.campaignId).toBe("111");
    expect(row.date).toBe("2026-12-01");
  });

  it("normalizes Meta Ads insight rows", () => {
    const row = normalizeMetaInsight(load("meta-insight.json"), "act_1");
    expect(row.platform).toBe("meta_ads");
    expect(row.spend).toBeCloseTo(40.5);
    expect(row.conversions).toBe(4);
    expect(row.conversionValue).toBe(220);
    expect(row.frequency).toBeCloseTo(1.33);
  });

  it("normalizes TikTok Ads insight rows", () => {
    const row = normalizeTikTokInsight(load("tiktok-insight.json"), "adv-1");
    expect(row.platform).toBe("tiktok_ads");
    expect(row.spend).toBeCloseTo(55.2);
    expect(row.conversions).toBe(5);
    expect(row.conversionValue).toBe(310);
    expect(row.campaignId).toBe("333");
  });

  it("normalizes Microsoft Advertising insight rows", () => {
    const row = normalizeMicrosoftAdsInsight(
      load("microsoft-insight.json"),
      "ms-1",
    );
    expect(row.platform).toBe("microsoft_ads");
    expect(row.spend).toBeCloseTo(22.5);
    expect(row.campaignId).toBe("444");
    expect(row.conversionValue).toBe(95);
  });

  it("parses generic CSV for any channel", () => {
    const csv = `date,platform,account_id,campaign_id,impressions,clicks,spend,currency,conversions,conversion_value
2026-12-01,taboola,acc,camp-1,1000,20,15,USD,1,40`;
    const rows = parseInsightsCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.platform).toBe("taboola");
    expect(rows[0]!.spend).toBe(15);
  });

  it("registers every platform in the matrix", () => {
    const ids = listAdapters().map((a) => a.id);
    for (const required of [
      "google_ads",
      "meta_ads",
      "tiktok_ads",
      "microsoft_ads",
      "linkedin_ads",
      "amazon_ads",
      "allegro_ads",
      "csv",
    ]) {
      expect(ids).toContain(required);
    }
    expect(ids.length).toBeGreaterThanOrEqual(30);
  });
});
