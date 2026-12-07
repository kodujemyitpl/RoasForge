import type { ProposedChange } from "../schema/common.js";
import type { GuardrailResult, GuardrailsConfig, GuardrailViolation } from "./types.js";

export interface EvaluateContext {
  currentBudget?: number;
  proposedBudget?: number;
  spendLastNDays?: number;
  conversionsLastNDays?: number;
  daysOfData?: number;
  nowUtcHour?: number;
}

export function evaluateGuardrails(
  change: ProposedChange,
  config: GuardrailsConfig,
  ctx: EvaluateContext = {},
): GuardrailResult {
  const violations: GuardrailViolation[] = [];

  if (config.killSwitch) {
    violations.push({
      code: "KILL_SWITCH",
      message: "Kill switch is enabled — all writes are blocked.",
      severity: "block",
    });
  }

  if (config.blockedActions.includes(change.action)) {
    violations.push({
      code: "BLOCKED_ACTION",
      message: `Action "${change.action}" is blocked by guardrails.`,
      severity: "block",
    });
  }

  if (config.protectedCampaignIds.includes(change.entityId)) {
    violations.push({
      code: "PROTECTED_CAMPAIGN",
      message: `Entity ${change.entityId} is protected and cannot be modified.`,
      severity: "block",
    });
  }

  if (config.protectedPlatforms.includes(change.platform)) {
    violations.push({
      code: "PROTECTED_PLATFORM",
      message: `Platform ${change.platform} is protected.`,
      severity: "block",
    });
  }

  if (
    change.action === "set_budget" ||
    change.action === "reallocate_budget"
  ) {
    const before = ctx.currentBudget ?? Number(change.before?.dailyBudget ?? NaN);
    const after =
      ctx.proposedBudget ?? Number(change.after?.dailyBudget ?? NaN);
    if (Number.isFinite(before) && Number.isFinite(after) && before > 0) {
      const pct = (Math.abs(after - before) / before) * 100;
      if (pct > config.maxBudgetChangePercent) {
        violations.push({
          code: "MAX_BUDGET_CHANGE",
          message: `Budget change ${pct.toFixed(1)}% exceeds max ${config.maxBudgetChangePercent}%.`,
          severity: "block",
        });
      }
    }
    if (
      config.maxDailyBudgetAbsolute != null &&
      Number.isFinite(after) &&
      after > config.maxDailyBudgetAbsolute
    ) {
      violations.push({
        code: "MAX_DAILY_BUDGET",
        message: `Proposed daily budget ${after} exceeds absolute cap ${config.maxDailyBudgetAbsolute}.`,
        severity: "block",
      });
    }
  }

  if (
    ctx.spendLastNDays != null &&
    ctx.spendLastNDays < config.minSpendBeforeOptimize
  ) {
    violations.push({
      code: "MIN_SPEND",
      message: `Only ${ctx.spendLastNDays} spend in window; need ${config.minSpendBeforeOptimize}.`,
      severity: "block",
    });
  }

  if (
    ctx.conversionsLastNDays != null &&
    ctx.conversionsLastNDays < config.minConversionsBeforeOptimize
  ) {
    violations.push({
      code: "MIN_CONVERSIONS",
      message: `Only ${ctx.conversionsLastNDays} conversions; need ${config.minConversionsBeforeOptimize}.`,
      severity: "block",
    });
  }

  if (ctx.daysOfData != null && ctx.daysOfData < config.minDaysOfData) {
    violations.push({
      code: "MIN_DAYS",
      message: `Only ${ctx.daysOfData} days of data; need ${config.minDaysOfData}.`,
      severity: "block",
    });
  }

  if (config.allowedHoursUtc) {
    const hour = ctx.nowUtcHour ?? new Date().getUTCHours();
    const { start, end } = config.allowedHoursUtc;
    const inWindow =
      start <= end ? hour >= start && hour <= end : hour >= start || hour <= end;
    if (!inWindow) {
      violations.push({
        code: "OUTSIDE_HOURS",
        message: `Current UTC hour ${hour} is outside allowed window ${start}-${end}.`,
        severity: "block",
      });
    }
  }

  if (!config.requireExplicitApproval) {
    violations.push({
      code: "APPROVAL_REQUIRED_FLAG_OFF",
      message: "requireExplicitApproval must stay true — refusing unsafe config.",
      severity: "block",
    });
  }

  const allowed = !violations.some((v) => v.severity === "block");
  return { allowed, violations };
}
