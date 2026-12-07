import { describe, expect, it } from "vitest";
import { generateDemoDataset } from "../demo/synthetic.js";
import { buildProfitReport } from "../profit/engine.js";
import {
  findBelowBreakEven,
  findWastedSpend,
  runFullAudit,
} from "./findings.js";

describe("audit findings", () => {
  const demo = generateDemoDataset(42);
  const report = buildProfitReport({
    insights: demo.insights,
    orders: demo.orders,
  });

  it("detects wasted spend campaigns", () => {
    const findings = findWastedSpend(report.byCampaign, 20);
    expect(findings.some((f) => f.campaignId === "tt-waste")).toBe(true);
  });

  it("flags below break-even campaigns", () => {
    const findings = findBelowBreakEven(report.byCampaign);
    expect(findings.length).toBeGreaterThan(0);
  });

  it("runs a full audit with multiple finding types", () => {
    const findings = runFullAudit({
      report,
      insights: demo.insights,
      monthlyBudget: 5000,
    });
    const codes = new Set(findings.map((f) => f.code));
    expect(codes.has("WASTED_SPEND")).toBe(true);
    expect(findings.length).toBeGreaterThan(3);
  });
});
