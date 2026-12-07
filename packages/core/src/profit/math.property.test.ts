import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import {
  breakEvenRoasFromMargin,
  computeContributionMargin,
  computeProfitMetrics,
} from "./math.js";

describe("profit math properties", () => {
  it("contribution margin is revenue - cogs - fees - refunds + shipping net", () => {
    fc.assert(
      fc.property(
        fc.record({
          spend: fc.float({ min: 0, max: 1e6, noNaN: true }),
          revenue: fc.float({ min: 0, max: 1e6, noNaN: true }),
          cogs: fc.float({ min: 0, max: 1e6, noNaN: true }),
          shippingRevenue: fc.float({ min: 0, max: 1e4, noNaN: true }),
          shippingCost: fc.float({ min: 0, max: 1e4, noNaN: true }),
          paymentFees: fc.float({ min: 0, max: 1e4, noNaN: true }),
          marketplaceFees: fc.float({ min: 0, max: 1e4, noNaN: true }),
          refunds: fc.float({ min: 0, max: 1e5, noNaN: true }),
        }),
        (input) => {
          const cm = computeContributionMargin(input);
          const expected =
            input.revenue +
            input.shippingRevenue -
            input.cogs -
            input.shippingCost -
            input.paymentFees -
            input.marketplaceFees -
            input.refunds;
          expect(cm).toBeCloseTo(expected, 5);
        },
      ),
      { numRuns: 100 },
    );
  });

  it("POAS equals CM/spend when spend > 0", () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: 1e5, noNaN: true }),
        fc.float({ min: 0, max: 1e6, noNaN: true }),
        fc.float({ min: 0, max: 1e6, noNaN: true }),
        (spend, revenue, cogs) => {
          const m = computeProfitMetrics({ spend, revenue, cogs });
          expect(m.poas).toBeCloseTo(m.contributionMargin / spend, 5);
          if (revenue > 0) {
            expect(m.roas).toBeCloseTo(revenue / spend, 5);
          }
        },
      ),
      { numRuns: 80 },
    );
  });

  it("break-even ROAS is inverse of positive margin rate", () => {
    fc.assert(
      fc.property(fc.float({ min: Math.fround(0.01), max: Math.fround(0.99), noNaN: true }), (rate) => {
        const be = breakEvenRoasFromMargin(rate);
        expect(be).not.toBeNull();
        expect(be!).toBeCloseTo(1 / rate, 5);
      }),
      { numRuns: 50 },
    );
  });

  it("belowBreakEven iff ROAS < break-even when both defined", () => {
    const m = computeProfitMetrics({
      spend: 100,
      revenue: 200,
      cogs: 150,
    });
    // CM = 50, rate = 50/200 = 0.25, BE = 4, ROAS = 2 → below
    expect(m.belowBreakEven).toBe(true);
    expect((m.roas ?? 0) < (m.breakEvenRoas ?? 0)).toBe(true);
  });
});
