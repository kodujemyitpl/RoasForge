import type { InsightRow } from "../schema/common.js";
import type { Order } from "../schema/store.js";
import {
  computeProfitMetrics,
  reconcileAttribution,
  type ProfitMetrics,
} from "./math.js";

export interface CampaignProfitRow extends ProfitMetrics {
  platform: string;
  accountId: string;
  campaignId: string;
  platformConversionValue: number;
  storeRevenue: number;
  attributionGap: number;
  attributionGapPct: number | null;
  impressions: number;
  clicks: number;
  conversions: number;
}

export interface BlendedProfitSummary {
  totalSpend: number;
  totalStoreRevenue: number;
  totalPlatformValue: number;
  metrics: ProfitMetrics;
  byPlatform: Record<string, ProfitMetrics & { spend: number; revenue: number }>;
  byCampaign: CampaignProfitRow[];
  currency: string;
}

function sumInsights(rows: InsightRow[]) {
  return rows.reduce(
    (acc, r) => {
      acc.spend += r.spend;
      acc.impressions += r.impressions;
      acc.clicks += r.clicks;
      acc.conversions += r.conversions;
      acc.conversionValue += r.conversionValue;
      return acc;
    },
    { spend: 0, impressions: 0, clicks: 0, conversions: 0, conversionValue: 0 },
  );
}

function orderEconomics(orders: Order[]) {
  return orders.reduce(
    (acc, o) => {
      acc.revenue += o.subtotal;
      acc.shippingRevenue += o.shipping;
      acc.shippingCost += o.shippingCost;
      acc.paymentFees += o.paymentFees;
      acc.marketplaceFees += o.marketplaceFees;
      acc.refunds += o.refundedAmount;
      const lineCogs =
        o.cogs ??
        o.lines.reduce((s, l) => s + (l.unitCogs ?? 0) * l.quantity, 0);
      acc.cogs += lineCogs;
      return acc;
    },
    {
      revenue: 0,
      cogs: 0,
      shippingRevenue: 0,
      shippingCost: 0,
      paymentFees: 0,
      marketplaceFees: 0,
      refunds: 0,
    },
  );
}

/**
 * Attribute store orders to campaigns using UTM / click ids when present.
 * Unattributed orders still count toward blended MER.
 */
export function attributeOrdersToCampaigns(orders: Order[]): Map<string, Order[]> {
  const map = new Map<string, Order[]>();
  for (const o of orders) {
    const key = o.attributedCampaignId ?? o.utmCampaign ?? "_unattributed";
    const list = map.get(key) ?? [];
    list.push(o);
    map.set(key, list);
  }
  return map;
}

export function buildProfitReport(opts: {
  insights: InsightRow[];
  orders: Order[];
  currency?: string;
}): BlendedProfitSummary {
  const currency = opts.currency ?? opts.insights[0]?.currency ?? "USD";
  const byCampaignInsights = new Map<string, InsightRow[]>();
  for (const row of opts.insights) {
    const key = row.campaignId ?? "_account";
    const list = byCampaignInsights.get(key) ?? [];
    list.push(row);
    byCampaignInsights.set(key, list);
  }

  const attributed = attributeOrdersToCampaigns(opts.orders);
  const byCampaign: CampaignProfitRow[] = [];

  for (const [campaignId, rows] of byCampaignInsights) {
    const sums = sumInsights(rows);
    const campaignOrders =
      attributed.get(campaignId) ??
      // fuzzy: match utmCampaign containing campaign id
      [...attributed.entries()]
        .filter(([k]) => k.includes(campaignId))
        .flatMap(([, v]) => v);
    const econ = orderEconomics(campaignOrders);
    // If no store attribution, fall back to platform value with estimated 40% CM
    const hasStore = campaignOrders.length > 0;
    const revenue = hasStore ? econ.revenue : sums.conversionValue;
    const cogs = hasStore ? econ.cogs : sums.conversionValue * 0.55;
    const metrics = computeProfitMetrics({
      spend: sums.spend,
      revenue,
      cogs,
      shippingRevenue: hasStore ? econ.shippingRevenue : 0,
      shippingCost: hasStore ? econ.shippingCost : 0,
      paymentFees: hasStore ? econ.paymentFees : 0,
      marketplaceFees: hasStore ? econ.marketplaceFees : 0,
      refunds: hasStore ? econ.refunds : 0,
    });
    const recon = reconcileAttribution({
      platformConversionValue: sums.conversionValue,
      storeAttributedRevenue: hasStore ? econ.revenue : sums.conversionValue,
    });
    byCampaign.push({
      platform: rows[0]?.platform ?? "csv",
      accountId: rows[0]?.accountId ?? "",
      campaignId,
      ...metrics,
      platformConversionValue: sums.conversionValue,
      storeRevenue: hasStore ? econ.revenue : 0,
      attributionGap: recon.gap,
      attributionGapPct: recon.gapPct,
      impressions: sums.impressions,
      clicks: sums.clicks,
      conversions: sums.conversions,
    });
  }

  const totalEcon = orderEconomics(opts.orders);
  const totalSpend = opts.insights.reduce((s, r) => s + r.spend, 0);
  const totalPlatformValue = opts.insights.reduce((s, r) => s + r.conversionValue, 0);
  const blended = computeProfitMetrics({
    spend: totalSpend,
    revenue: totalEcon.revenue || totalPlatformValue,
    cogs: totalEcon.cogs || totalPlatformValue * 0.55,
    shippingRevenue: totalEcon.shippingRevenue,
    shippingCost: totalEcon.shippingCost,
    paymentFees: totalEcon.paymentFees,
    marketplaceFees: totalEcon.marketplaceFees,
    refunds: totalEcon.refunds,
  });

  const byPlatform: BlendedProfitSummary["byPlatform"] = {};
  for (const row of opts.insights) {
    const prev = byPlatform[row.platform];
    const spend = (prev?.spend ?? 0) + row.spend;
    const revenue = (prev?.revenue ?? 0) + row.conversionValue;
    const metrics = computeProfitMetrics({
      spend,
      revenue,
      cogs: revenue * 0.55,
    });
    byPlatform[row.platform] = { ...metrics, spend, revenue };
  }

  return {
    totalSpend,
    totalStoreRevenue: totalEcon.revenue,
    totalPlatformValue,
    metrics: blended,
    byPlatform,
    byCampaign,
    currency,
  };
}
