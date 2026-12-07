import { describe, expect, it } from "vitest";
import { evaluateGuardrails } from "./evaluate.js";
import { DEFAULT_GUARDRAILS } from "./load.js";
import type { ProposedChange } from "../schema/common.js";

const baseChange: ProposedChange = {
  id: "chg-1",
  platform: "google_ads",
  accountId: "acc-1",
  entityType: "campaign",
  entityId: "camp-1",
  action: "set_budget",
  description: "Raise budget",
  rationale: "test",
  before: { dailyBudget: 100 },
  after: { dailyBudget: 150 },
  requiresApproval: true,
};

describe("guardrails", () => {
  it("blocks budget changes above max percent", () => {
    const result = evaluateGuardrails(baseChange, DEFAULT_GUARDRAILS, {
      currentBudget: 100,
      proposedBudget: 150,
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
    });
    expect(result.allowed).toBe(false);
    expect(result.violations.some((v) => v.code === "MAX_BUDGET_CHANGE")).toBe(true);
  });

  it("allows modest budget changes with enough data", () => {
    const change = {
      ...baseChange,
      after: { dailyBudget: 115 },
    };
    const result = evaluateGuardrails(change, DEFAULT_GUARDRAILS, {
      currentBudget: 100,
      proposedBudget: 115,
      spendLastNDays: 200,
      conversionsLastNDays: 20,
      daysOfData: 14,
    });
    expect(result.allowed).toBe(true);
  });

  it("respects kill switch", () => {
    const result = evaluateGuardrails(
      baseChange,
      { ...DEFAULT_GUARDRAILS, killSwitch: true },
      { spendLastNDays: 200, conversionsLastNDays: 20, daysOfData: 14 },
    );
    expect(result.allowed).toBe(false);
    expect(result.violations.some((v) => v.code === "KILL_SWITCH")).toBe(true);
  });

  it("blocks protected campaigns", () => {
    const result = evaluateGuardrails(
      baseChange,
      { ...DEFAULT_GUARDRAILS, protectedCampaignIds: ["camp-1"] },
      {
        currentBudget: 100,
        proposedBudget: 110,
        spendLastNDays: 200,
        conversionsLastNDays: 20,
        daysOfData: 14,
      },
    );
    expect(result.allowed).toBe(false);
    expect(result.violations.some((v) => v.code === "PROTECTED_CAMPAIGN")).toBe(true);
  });
});
