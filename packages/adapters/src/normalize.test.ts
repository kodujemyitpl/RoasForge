import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normalizeGoogleInsight } from "./google-ads/client.js";
import { normalizeMetaInsight } from "./meta-ads/client.js";
import { normalizeTikTokInsight } from "./tiktok-ads/client.js";
import { normalizeMicrosoftAdsInsight } from "./microsoft-ads/index.js";
import { normalizeLinkedinAdsInsight } from "./linkedin-ads/index.js";
import { normalizeAmazonAdsInsight } from "./amazon-ads/index.js";
import { normalizeTaboolaInsight } from "./taboola/index.js";
import { parseInsightsCsv } from "./csv/index.js";
import { listAdapters, createAdapter } from "./registry.js";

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
  });

  it("normalizes Meta Ads insight rows", () => {
    const row = normalizeMetaInsight(load("meta-insight.json"), "act_1");
    expect(row.platform).toBe("meta_ads");
    expect(row.spend).toBeCloseTo(40.5);
    expect(row.conversions).toBe(4);
    expect(row.conversionValue).toBe(220);
  });

  it("normalizes TikTok Ads insight rows", () => {
    const row = normalizeTikTokInsight(load("tiktok-insight.json"), "adv-1");
    expect(row.platform).toBe("tiktok_ads");
    expect(row.spend).toBeCloseTo(55.2);
    expect(row.conversionValue).toBe(310);
  });

  it("normalizes Microsoft Advertising insight rows", () => {
    const row = normalizeMicrosoftAdsInsight(
      load("microsoft-insight.json"),
      "ms-1",
    );
    expect(row.platform).toBe("microsoft_ads");
    expect(row.spend).toBeCloseTo(22.5);
    expect(row.campaignId).toBe("444");
  });

  it("normalizes LinkedIn Ads fixture", () => {
    const row = normalizeLinkedinAdsInsight(
      load("linkedin-ads/insight.json"),
      "li-1",
    );
    expect(row.platform).toBe("linkedin_ads");
    expect(row.spend).toBeGreaterThan(0);
  });

  it("normalizes Amazon Ads fixture", () => {
    const row = normalizeAmazonAdsInsight(
      load("amazon-ads/insight.json"),
      "amz-1",
    );
    expect(row.platform).toBe("amazon_ads");
  });

  it("normalizes Taboola fixture", () => {
    const row = normalizeTaboolaInsight(load("taboola/insight.json"), "tb-1");
    expect(row.platform).toBe("taboola");
  });

  it("parses generic CSV for import-only channels", () => {
    const csv = `date,platform,account_id,campaign_id,impressions,clicks,spend,currency,conversions,conversion_value
2026-12-01,ceneo,acc,camp-1,1000,20,15,PLN,1,40`;
    const rows = parseInsightsCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.platform).toBe("ceneo");
  });

  it("registers every platform with honest maturity", () => {
    const metas = listAdapters();
    expect(metas.length).toBeGreaterThanOrEqual(30);
    for (const m of metas) {
      expect(["stable", "beta", "import_only"]).toContain(m.maturity);
      expect(m.apiVersion).toBeTruthy();
      expect(m.credentialsNeeded.length).toBeGreaterThan(0);
    }
    expect(metas.find((m) => m.id === "ceneo")?.maturity).toBe("import_only");
    expect(metas.find((m) => m.id === "microsoft_ads")?.maturity).toBe("beta");
    expect(metas.find((m) => m.id === "google_ads")?.maturity).toBe("stable");
  });

  it("createAdapter returns maturity-aware instances", () => {
    const ms = createAdapter("microsoft_ads");
    expect(ms.maturity).toBe("beta");
    expect(ms.api.apiVersion).toBe("v13");
    const ceneo = createAdapter("ceneo");
    expect(ceneo.maturity).toBe("import_only");
  });
});
