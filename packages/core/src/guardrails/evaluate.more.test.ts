import { describe, expect, it } from "vitest";
import { evaluateGuardrails } from "./evaluate.js";
import { DEFAULT_GUARDRAILS } from "./load.js";
import type { ProposedChange } from "../schema/common.js";

const change = (over: Partial<ProposedChange> = {}): ProposedChange => ({
  id: "1",
  platform: "google_ads",
  accountId: "a",
  entityType: "campaign",
  entityId: "c",
  action: "pause_campaign",
  description: "x",
  rationale: "y",
  after: { status: "paused" },
  requiresApproval: true,
  ...over,
});

describe("guardrails edge cases", () => {
  it("blocks blocked actions and protected platforms", () => {
    const r1 = evaluateGuardrails(change({ action: "custom" }), {
      ...DEFAULT_GUARDRAILS,
      blockedActions: ["custom"],
    }, { spendLastNDays: 200, conversionsLastNDays: 20, daysOfData: 14 });
    expect(r1.allowed).toBe(false);

    const r2 = evaluateGuardrails(change(), {
      ...DEFAULT_GUARDRAILS,
      protectedPlatforms: ["google_ads"],
    }, { spendLastNDays: 200, conversionsLastNDays: 20, daysOfData: 14 });
    expect(r2.allowed).toBe(false);
  });

  it("blocks min spend/conversions/days and outside hours", () => {
    const r = evaluateGuardrails(change(), DEFAULT_GUARDRAILS, {
      spendLastNDays: 1,
      conversionsLastNDays: 0,
      daysOfData: 1,
      nowUtcHour: 3,
    });
    expect(r.violations.map((v) => v.code)).toEqual(
      expect.arrayContaining(["MIN_SPEND", "MIN_CONVERSIONS", "MIN_DAYS"]),
    );

    const hours = evaluateGuardrails(change(), {
      ...DEFAULT_GUARDRAILS,
      allowedHoursUtc: { start: 8, end: 18 },
    }, {
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
      nowUtcHour: 3,
    });
    expect(hours.violations.some((v) => v.code === "OUTSIDE_HOURS")).toBe(true);
  });

  it("blocks absolute budget cap", () => {
    const r = evaluateGuardrails(
      change({
        action: "set_budget",
        before: { dailyBudget: 100 },
        after: { dailyBudget: 500 },
      }),
      { ...DEFAULT_GUARDRAILS, maxBudgetChangePercent: 1000, maxDailyBudgetAbsolute: 200 },
      {
        currentBudget: 100,
        proposedBudget: 500,
        spendLastNDays: 200,
        conversionsLastNDays: 20,
        daysOfData: 14,
      },
    );
    expect(r.violations.some((v) => v.code === "MAX_DAILY_BUDGET")).toBe(true);
  });

  it("blocks when requireExplicitApproval is false", () => {
    const r = evaluateGuardrails(change(), {
      ...DEFAULT_GUARDRAILS,
      requireExplicitApproval: false,
    }, {
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
    });
    expect(r.allowed).toBe(false);
    expect(r.violations.some((v) => v.code === "APPROVAL_REQUIRED_FLAG_OFF")).toBe(true);
  });

  it("handles wrap-around allowedHoursUtc windows", () => {
    const overnight = evaluateGuardrails(change(), {
      ...DEFAULT_GUARDRAILS,
      allowedHoursUtc: { start: 22, end: 6 },
    }, {
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
      nowUtcHour: 12,
    });
    expect(overnight.violations.some((v) => v.code === "OUTSIDE_HOURS")).toBe(true);

    const inside = evaluateGuardrails(change(), {
      ...DEFAULT_GUARDRAILS,
      allowedHoursUtc: { start: 22, end: 6 },
    }, {
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
      nowUtcHour: 23,
    });
    expect(inside.violations.some((v) => v.code === "OUTSIDE_HOURS")).toBe(false);
  });
});
