/**
 * Profit math for ecommerce advertising.
 *
 * Platform ROAS = conversion_value / spend (what Google/Meta/TikTok show)
 * POAS (Profit on Ad Spend) = contribution_margin / spend
 * MER (Marketing Efficiency Ratio) = total_revenue / total_ad_spend (blended)
 * Break-even ROAS = 1 / contribution_margin_rate
 */

export interface ProfitInputs {
  /** Ad spend in the period (same currency as revenue). */
  spend: number;
  /** Gross merchandise / order revenue attributed or blended. */
  revenue: number;
  /** Cost of goods sold for those orders. */
  cogs: number;
  /** Shipping charged to customer. */
  shippingRevenue?: number;
  /** Actual shipping cost paid to carriers. */
  shippingCost?: number;
  /** Payment processor fees. */
  paymentFees?: number;
  /** Marketplace / platform fees. */
  marketplaceFees?: number;
  /** Refunds & returns in the period. */
  refunds?: number;
  /** Other variable costs (packaging, etc.). */
  otherVariableCosts?: number;
}

export interface ProfitMetrics {
  spend: number;
  revenue: number;
  netRevenue: number;
  contributionMargin: number;
  contributionMarginRate: number;
  /** Classic platform ROAS (revenue / spend). */
  roas: number | null;
  /** Profit on Ad Spend (contribution margin / spend). */
  poas: number | null;
  /** Marketing Efficiency Ratio (revenue / spend) — same as blended ROAS. */
  mer: number | null;
  /** Break-even ROAS given current margin structure. */
  breakEvenRoas: number | null;
  /** True when platform ROAS is below break-even. */
  belowBreakEven: boolean;
  /** Estimated profit after ads. */
  profitAfterAds: number;
}

function safeDiv(n: number, d: number): number | null {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  return n / d;
}

export function computeContributionMargin(input: ProfitInputs): number {
  const shippingRevenue = input.shippingRevenue ?? 0;
  const shippingCost = input.shippingCost ?? 0;
  const paymentFees = input.paymentFees ?? 0;
  const marketplaceFees = input.marketplaceFees ?? 0;
  const refunds = input.refunds ?? 0;
  const other = input.otherVariableCosts ?? 0;

  return (
    input.revenue +
    shippingRevenue -
    input.cogs -
    shippingCost -
    paymentFees -
    marketplaceFees -
    refunds -
    other
  );
}

export function computeProfitMetrics(input: ProfitInputs): ProfitMetrics {
  const shippingRevenue = input.shippingRevenue ?? 0;
  const refunds = input.refunds ?? 0;
  const netRevenue = input.revenue + shippingRevenue - refunds;
  const contributionMargin = computeContributionMargin(input);
  const contributionMarginRate = safeDiv(contributionMargin, Math.max(netRevenue, 0)) ?? 0;
  const roas = safeDiv(input.revenue, input.spend);
  const poas = safeDiv(contributionMargin, input.spend);
  const mer = safeDiv(netRevenue, input.spend);
  const breakEvenRoas =
    contributionMarginRate > 0 ? safeDiv(1, contributionMarginRate) : null;
  const belowBreakEven =
    breakEvenRoas !== null && roas !== null ? roas < breakEvenRoas : false;

  return {
    spend: input.spend,
    revenue: input.revenue,
    netRevenue,
    contributionMargin,
    contributionMarginRate,
    roas,
    poas,
    mer,
    breakEvenRoas,
    belowBreakEven,
    profitAfterAds: contributionMargin - input.spend,
  };
}

/**
 * Reconcile platform-reported conversion value vs store orders.
 * Positive gap means platform over-attributes; negative means under.
 */
export function reconcileAttribution(opts: {
  platformConversionValue: number;
  storeAttributedRevenue: number;
}): {
  platformValue: number;
  storeValue: number;
  gap: number;
  gapPct: number | null;
} {
  const gap = opts.platformConversionValue - opts.storeAttributedRevenue;
  const gapPct = safeDiv(gap, opts.storeAttributedRevenue);
  return {
    platformValue: opts.platformConversionValue,
    storeValue: opts.storeAttributedRevenue,
    gap,
    gapPct,
  };
}

/** Convert amount using a simple FX rate map (baseCurrency → rates). */
export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>,
): number {
  if (from === to) return amount;
  const fromRate = rates[from.toUpperCase()];
  const toRate = rates[to.toUpperCase()];
  if (fromRate == null || toRate == null) {
    throw new Error(`Missing FX rate for ${from}→${to}`);
  }
  // rates are expressed as units of currency per 1 base unit
  return (amount / fromRate) * toRate;
}

export function breakEvenRoasFromMargin(marginRate: number): number | null {
  if (!Number.isFinite(marginRate) || marginRate <= 0) return null;
  return 1 / marginRate;
}
