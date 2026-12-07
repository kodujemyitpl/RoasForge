import { z } from "zod";
import { ChangeAction, PlatformId } from "../schema/common.js";

export const GuardrailsConfig = z.object({
  version: z.literal(1).default(1),
  dryRunDefault: z.boolean().default(true),
  neverAutoApply: z.literal(true).default(true),
  maxBudgetChangePercent: z.number().positive().default(20),
  maxDailyBudgetAbsolute: z.number().positive().optional(),
  minSpendBeforeOptimize: z.number().nonnegative().default(50),
  minConversionsBeforeOptimize: z.number().nonnegative().default(5),
  minDaysOfData: z.number().int().positive().default(7),
  blockedActions: z.array(ChangeAction).default([]),
  protectedCampaignIds: z.array(z.string()).default([]),
  protectedPlatforms: z.array(PlatformId).default([]),
  requireExplicitApproval: z.boolean().default(true),
  killSwitch: z.boolean().default(false),
  allowedHoursUtc: z
    .object({
      start: z.number().int().min(0).max(23).default(0),
      end: z.number().int().min(0).max(23).default(23),
    })
    .optional(),
});
export type GuardrailsConfig = z.infer<typeof GuardrailsConfig>;

export interface GuardrailViolation {
  code: string;
  message: string;
  severity: "block" | "warn";
}

export interface GuardrailResult {
  allowed: boolean;
  violations: GuardrailViolation[];
}
