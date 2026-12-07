import type { InsightRow, Campaign, AdAccount } from "../schema/common.js";
import type { Order } from "../schema/store.js";

function dateOffset(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export interface DemoDataset {
  accounts: AdAccount[];
  campaigns: Campaign[];
  insights: InsightRow[];
  orders: Order[];
}

/** Deterministic multi-channel demo for Google Ads, Meta Ads, TikTok Ads, Microsoft Ads. */
export function generateDemoDataset(seed = 42): DemoDataset {
  const r = rand(seed);

  const accounts: AdAccount[] = [
    {
      id: "ga-demo-1",
      platform: "google_ads",
      name: "Demo Google Ads",
      currency: "USD",
      timezone: "America/New_York",
      status: "active",
    },
    {
      id: "meta-demo-1",
      platform: "meta_ads",
      name: "Demo Meta Ads (FB+IG)",
      currency: "USD",
      timezone: "America/Los_Angeles",
      status: "active",
    },
    {
      id: "tt-demo-1",
      platform: "tiktok_ads",
      name: "Demo TikTok Ads",
      currency: "USD",
      timezone: "UTC",
      status: "active",
    },
    {
      id: "ms-demo-1",
      platform: "microsoft_ads",
      name: "Demo Microsoft Advertising",
      currency: "USD",
      timezone: "UTC",
      status: "active",
    },
  ];

  const campaignDefs: Array<{
    id: string;
    accountId: string;
    platform: Campaign["platform"];
    name: string;
    profile: "winner" | "breakeven" | "loser" | "waste";
    dailyBudget: number;
  }> = [
    {
      id: "ga-brand",
      accountId: "ga-demo-1",
      platform: "google_ads",
      name: "Google Search — Brand",
      profile: "winner",
      dailyBudget: 80,
    },
    {
      id: "ga-nonbrand",
      accountId: "ga-demo-1",
      platform: "google_ads",
      name: "Google Search — Non-Brand",
      profile: "breakeven",
      dailyBudget: 120,
    },
    {
      id: "ga-shopping",
      accountId: "ga-demo-1",
      platform: "google_ads",
      name: "Google Shopping — Feed",
      profile: "winner",
      dailyBudget: 150,
    },
    {
      id: "meta-prospecting",
      accountId: "meta-demo-1",
      platform: "meta_ads",
      name: "Meta Prospecting — Catalog",
      profile: "breakeven",
      dailyBudget: 100,
    },
    {
      id: "meta-retargeting",
      accountId: "meta-demo-1",
      platform: "meta_ads",
      name: "Meta Retargeting — 30d",
      profile: "winner",
      dailyBudget: 60,
    },
    {
      id: "meta-fatigue",
      accountId: "meta-demo-1",
      platform: "meta_ads",
      name: "Meta Awareness — Old Creative",
      profile: "loser",
      dailyBudget: 70,
    },
    {
      id: "tt-spark",
      accountId: "tt-demo-1",
      platform: "tiktok_ads",
      name: "TikTok Spark Ads — UGC",
      profile: "winner",
      dailyBudget: 90,
    },
    {
      id: "tt-waste",
      accountId: "tt-demo-1",
      platform: "tiktok_ads",
      name: "TikTok Broad — Test",
      profile: "waste",
      dailyBudget: 40,
    },
    {
      id: "ms-search",
      accountId: "ms-demo-1",
      platform: "microsoft_ads",
      name: "Microsoft Search — Brand",
      profile: "winner",
      dailyBudget: 45,
    },
  ];

  const campaigns: Campaign[] = campaignDefs.map((c) => ({
    id: c.id,
    accountId: c.accountId,
    platform: c.platform,
    name: c.name,
    status: "active",
    dailyBudget: { amount: c.dailyBudget, currency: "USD" },
  }));

  const insights: InsightRow[] = [];
  const orders: Order[] = [];
  let orderSeq = 1;

  for (let day = 29; day >= 0; day--) {
    const date = dateOffset(day);
    for (const c of campaignDefs) {
      const noise = 0.7 + r() * 0.6;
      let spend = c.dailyBudget * (0.85 + r() * 0.3) * noise;
      let conversions = 0;
      let conversionValue = 0;
      let ctr = 0.02;
      let frequency = 1.2 + r() * 0.5;

      switch (c.profile) {
        case "winner":
          conversions = Math.max(1, Math.round((spend / 28) * (0.9 + r() * 0.4)));
          conversionValue = conversions * (55 + r() * 40);
          ctr = 0.035 + r() * 0.02;
          break;
        case "breakeven":
          conversions = Math.max(0, Math.round((spend / 45) * (0.8 + r() * 0.5)));
          conversionValue = conversions * (48 + r() * 25);
          ctr = 0.02 + r() * 0.015;
          break;
        case "loser":
          conversions = Math.max(0, Math.round((spend / 80) * r()));
          conversionValue = conversions * (40 + r() * 20);
          // fatigue: CTR decays, frequency rises over time
          ctr = Math.max(0.005, 0.03 - (29 - day) * 0.0008 + r() * 0.002);
          frequency = 1.5 + (29 - day) * 0.08;
          break;
        case "waste":
          conversions = 0;
          conversionValue = 0;
          ctr = 0.01 + r() * 0.005;
          break;
      }

      // anomaly spike on day 3 for meta-fatigue
      if (c.id === "meta-fatigue" && day === 3) {
        spend *= 3.2;
      }

      const impressions = Math.round(spend / 0.012);
      const clicks = Math.round(impressions * ctr);

      insights.push({
        date,
        platform: c.platform,
        accountId: c.accountId,
        campaignId: c.id,
        adId: c.profile === "loser" ? `${c.id}-ad-1` : undefined,
        impressions,
        clicks,
        spend: Math.round(spend * 100) / 100,
        currency: "USD",
        conversions,
        conversionValue: Math.round(conversionValue * 100) / 100,
        frequency: Math.round(frequency * 100) / 100,
        ctr,
        platformRoas: spend > 0 ? conversionValue / spend : 0,
      });

      // store orders attributed to winning/breakeven campaigns
      if (conversions > 0 && c.profile !== "waste") {
        for (let i = 0; i < conversions; i++) {
          const revenue = 45 + r() * 50;
          const cogs = revenue * (0.42 + r() * 0.12);
          const shipping = 5 + r() * 8;
          const shippingCost = 4 + r() * 5;
          const paymentFees = revenue * 0.029 + 0.3;
          orders.push({
            id: `ord-${orderSeq++}`,
            storeId: "shopify",
            createdAt: `${date}T12:00:00.000Z`,
            currency: "USD",
            status: r() > 0.92 ? "refunded" : "fulfilled",
            subtotal: Math.round(revenue * 100) / 100,
            shipping: Math.round(shipping * 100) / 100,
            shippingCost: Math.round(shippingCost * 100) / 100,
            paymentFees: Math.round(paymentFees * 100) / 100,
            marketplaceFees: 0,
            tax: 0,
            discount: 0,
            refundedAmount: r() > 0.92 ? Math.round(revenue * 100) / 100 : 0,
            total: Math.round((revenue + shipping) * 100) / 100,
            cogs: Math.round(cogs * 100) / 100,
            attributedPlatform: c.platform,
            attributedCampaignId: c.id,
            utmCampaign: c.id,
            lines: [
              {
                productId: `sku-${(orderSeq % 12) + 1}`,
                name: `Demo Product ${(orderSeq % 12) + 1}`,
                quantity: 1,
                unitPrice: Math.round(revenue * 100) / 100,
                unitCogs: Math.round(cogs * 100) / 100,
                discount: 0,
                tax: 0,
              },
            ],
          });
        }
      }
    }
  }

  return { accounts, campaigns, insights, orders };
}
