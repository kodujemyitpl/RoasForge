import { readFileSync, existsSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { GuardrailsConfig } from "./types.js";

export const DEFAULT_GUARDRAILS: GuardrailsConfig = GuardrailsConfig.parse({
  version: 1,
  dryRunDefault: true,
  neverAutoApply: true,
  maxBudgetChangePercent: 20,
  minSpendBeforeOptimize: 50,
  minConversionsBeforeOptimize: 5,
  minDaysOfData: 7,
  blockedActions: [],
  protectedCampaignIds: [],
  protectedPlatforms: [],
  requireExplicitApproval: true,
  killSwitch: false,
});

export function loadGuardrails(path?: string): GuardrailsConfig {
  if (!path || !existsSync(path)) {
    return DEFAULT_GUARDRAILS;
  }
  const raw = readFileSync(path, "utf8");
  const parsed = parseYaml(raw) as unknown;
  return GuardrailsConfig.parse(parsed);
}
