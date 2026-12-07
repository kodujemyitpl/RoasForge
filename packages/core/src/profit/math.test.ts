import { describe, expect, it } from "vitest";
import {
  breakEvenRoasFromMargin,
  computeContributionMargin,
  computeProfitMetrics,
  convertCurrency,
  reconcileAttribution,
} from "./math.js";

describe("profit math", () => {
  it("computes contribution margin with fees and refunds", () => {
    const cm = computeContributionMargin({
      spend: 100,
      revenue: 400,
      cogs: 160,
      shippingRevenue: 20,
      shippingCost: 18,
      paymentFees: 12,
      marketplaceFees: 0,
      refunds: 40,
    });
    // 400 + 20 - 160 - 18 - 12 - 0 - 40 = 190
    expect(cm).toBe(190);
  });

  it("computes POAS distinct from ROAS", () => {
    const m = computeProfitMetrics({
      spend: 100,
      revenue: 400,
      cogs: 200,
      paymentFees: 12,
      shippingCost: 8,
      refunds: 0,
    });
    // CM = 400 - 200 - 8 - 12 = 180
    expect(m.roas).toBeCloseTo(4);
    expect(m.poas).toBeCloseTo(1.8);
    expect(m.mer).toBeCloseTo(4);
    expect(m.breakEvenRoas).toBeCloseTo(1 / m.contributionMarginRate);
    expect(m.belowBreakEven).toBe(false);
    expect(m.profitAfterAds).toBeCloseTo(80);
  });

  it("flags below break-even when ROAS is too low for margin", () => {
    // 30% CM rate → break-even ROAS ≈ 3.33
    const m = computeProfitMetrics({
      spend: 100,
      revenue: 250,
      cogs: 175,
    });
    expect(m.roas).toBeCloseTo(2.5);
    expect(m.belowBreakEven).toBe(true);
  });

  it("breakEvenRoasFromMargin", () => {
    expect(breakEvenRoasFromMargin(0.4)).toBeCloseTo(2.5);
    expect(breakEvenRoasFromMargin(0)).toBeNull();
  });

  it("reconciles platform vs store attribution", () => {
    const r = reconcileAttribution({
      platformConversionValue: 1200,
      storeAttributedRevenue: 1000,
    });
    expect(r.gap).toBe(200);
    expect(r.gapPct).toBeCloseTo(0.2);
  });

  it("converts multi-currency amounts", () => {
    // rates relative to USD
    const rates = { USD: 1, EUR: 0.92, PLN: 4.0 };
    expect(convertCurrency(100, "USD", "PLN", rates)).toBeCloseTo(400);
    expect(convertCurrency(400, "PLN", "USD", rates)).toBeCloseTo(100);
    expect(convertCurrency(50, "EUR", "EUR", rates)).toBe(50);
  });
});
