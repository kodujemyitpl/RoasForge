import type { CampaignProfitRow, BlendedProfitSummary } from "../profit/engine.js";
import type { InsightRow, ProposedChange } from "../schema/common.js";

function randomUUID(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `rf-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export type FindingSeverity = "critical" | "high" | "medium" | "low" | "info";

export interface AuditFinding {
  id: string;
  code: string;
  severity: FindingSeverity;
  title: string;
  detail: string;
  platform?: string;
  campaignId?: string;
  estimatedWaste?: number;
  suggestedAction?: Omit<ProposedChange, "id" | "requiresApproval">;
}

function mean(xs: number[]): number {
  if (xs.length === 0) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function stddev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

/** Campaigns with spend and zero conversions — classic wasted spend. */
export function findWastedSpend(
  campaigns: CampaignProfitRow[],
  minSpend = 30,
): AuditFinding[] {
  return campaigns
    .filter((c) => c.spend >= minSpend && c.conversions === 0)
    .map((c) => ({
      id: randomUUID(),
      code: "WASTED_SPEND",
      severity: "high" as const,
      title: `Wasted spend on ${c.campaignId}`,
      detail: `Spent ${c.spend.toFixed(2)} with 0 conversions on ${c.platform}.`,
      platform: c.platform,
      campaignId: c.campaignId,
      estimatedWaste: c.spend,
      suggestedAction: {
        platform: c.platform as ProposedChange["platform"],
        accountId: c.accountId,
        entityType: "campaign" as const,
        entityId: c.campaignId,
        action: "pause_campaign" as const,
        description: `Pause campaign ${c.campaignId} (no conversions)`,
        rationale: "Zero conversions above minimum spend threshold.",
        after: { status: "paused" },
        before: { status: "active" },
      },
    }));
}

/** Campaigns whose platform ROAS is below break-even ROAS. */
export function findBelowBreakEven(campaigns: CampaignProfitRow[]): AuditFinding[] {
  return campaigns
    .filter((c) => c.belowBreakEven && c.spend > 0)
    .map((c) => ({
      id: randomUUID(),
      code: "BELOW_BREAK_EVEN",
      severity: "critical" as const,
      title: `Below break-even: ${c.campaignId}`,
      detail: `ROAS ${(c.roas ?? 0).toFixed(2)} < break-even ${(c.breakEvenRoas ?? 0).toFixed(2)}. POAS ${(c.poas ?? 0).toFixed(2)}.`,
      platform: c.platform,
      campaignId: c.campaignId,
      estimatedWaste: Math.max(0, -c.profitAfterAds),
      suggestedAction: {
        platform: c.platform as ProposedChange["platform"],
        accountId: c.accountId,
        entityType: "campaign" as const,
        entityId: c.campaignId,
        action: "set_budget" as const,
        description: `Reduce budget 20% on ${c.campaignId}`,
        rationale: "Campaign is below break-even ROAS; cut spend until creative/offer fixed.",
        before: {},
        after: { dailyBudgetDeltaPct: -20 },
      },
    }));
}

/** Detect spend spikes vs trailing mean (simple anomaly). */
export function findSpendAnomalies(
  insights: InsightRow[],
  zThreshold = 2.5,
): AuditFinding[] {
  const byCampaign = new Map<string, InsightRow[]>();
  for (const row of insights) {
    const key = `${row.platform}:${row.campaignId ?? "account"}`;
    const list = byCampaign.get(key) ?? [];
    list.push(row);
    byCampaign.set(key, list);
  }
  const findings: AuditFinding[] = [];
  for (const [key, rows] of byCampaign) {
    const spends = rows.map((r) => r.spend);
    if (spends.length < 5) continue;
    const m = mean(spends.slice(0, -1));
    const sd = stddev(spends.slice(0, -1));
    const last = spends[spends.length - 1]!;
    if (sd === 0) continue;
    const z = (last - m) / sd;
    if (z >= zThreshold) {
      const [platform, campaignId] = key.split(":");
      findings.push({
        id: randomUUID(),
        code: "SPEND_ANOMALY",
        severity: "medium",
        title: `Spend anomaly on ${campaignId}`,
        detail: `Latest day spend ${last.toFixed(2)} is z=${z.toFixed(2)} vs trailing mean ${m.toFixed(2)}.`,
        platform,
        campaignId,
      });
    }
  }
  return findings;
}

/** Creative fatigue: CTR drop + frequency rise. */
export function findCreativeFatigue(insights: InsightRow[]): AuditFinding[] {
  const byAd = new Map<string, InsightRow[]>();
  for (const row of insights) {
    if (!row.adId) continue;
    const list = byAd.get(row.adId) ?? [];
    list.push(row);
    byAd.set(row.adId, list);
  }
  const findings: AuditFinding[] = [];
  for (const [adId, rows] of byAd) {
    const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length < 6) continue;
    const first = sorted.slice(0, 3);
    const last = sorted.slice(-3);
    const ctrFirst =
      first.reduce((s, r) => s + r.clicks, 0) /
      Math.max(1, first.reduce((s, r) => s + r.impressions, 0));
    const ctrLast =
      last.reduce((s, r) => s + r.clicks, 0) /
      Math.max(1, last.reduce((s, r) => s + r.impressions, 0));
    const freqFirst = mean(first.map((r) => r.frequency ?? 0).filter(Boolean));
    const freqLast = mean(last.map((r) => r.frequency ?? 0).filter(Boolean));
    if (ctrFirst > 0 && ctrLast / ctrFirst < 0.6 && freqLast > freqFirst * 1.3) {
      findings.push({
        id: randomUUID(),
        code: "CREATIVE_FATIGUE",
        severity: "medium",
        title: `Creative fatigue on ad ${adId}`,
        detail: `CTR dropped from ${(ctrFirst * 100).toFixed(2)}% to ${(ctrLast * 100).toFixed(2)}% while frequency rose.`,
        platform: sorted[0]?.platform,
        campaignId: sorted[0]?.campaignId,
        suggestedAction: {
          platform: sorted[0]!.platform,
          accountId: sorted[0]!.accountId,
          entityType: "ad",
          entityId: adId,
          action: "pause_ad",
          description: `Pause fatigued ad ${adId}`,
          rationale: "CTR decay with rising frequency suggests creative fatigue.",
          after: { status: "paused" },
        },
      });
    }
  }
  return findings;
}

/** Suggest moving budget from losing channels to profitable ones. */
export function suggestBudgetReallocation(
  report: BlendedProfitSummary,
): AuditFinding[] {
  const winners = report.byCampaign.filter((c) => (c.poas ?? 0) > 1 && c.spend > 0);
  const losers = report.byCampaign.filter((c) => (c.poas ?? 0) < 0.5 && c.spend > 0);
  if (winners.length === 0 || losers.length === 0) return [];
  const from = losers.sort((a, b) => a.poas! - b.poas!)[0]!;
  const to = winners.sort((a, b) => b.poas! - a.poas!)[0]!;
  const move = Math.min(from.spend * 0.2, to.spend * 0.3);
  return [
    {
      id: randomUUID(),
      code: "REALLOCATE_BUDGET",
      severity: "info",
      title: "Cross-channel budget reallocation",
      detail: `Move ~${move.toFixed(2)} from ${from.platform}/${from.campaignId} (POAS ${(from.poas ?? 0).toFixed(2)}) to ${to.platform}/${to.campaignId} (POAS ${(to.poas ?? 0).toFixed(2)}).`,
      platform: from.platform,
      campaignId: from.campaignId,
      suggestedAction: {
        platform: from.platform as ProposedChange["platform"],
        accountId: from.accountId,
        entityType: "campaign",
        entityId: from.campaignId,
        action: "reallocate_budget",
        description: `Reallocate ${move.toFixed(2)} → ${to.campaignId}`,
        rationale: "Shift spend toward higher POAS campaigns.",
        after: {
          fromCampaignId: from.campaignId,
          toCampaignId: to.campaignId,
          amount: move,
        },
      },
    },
  ];
}

/** Budget pacing: projected month spend vs remaining days. */
export function findBudgetPacing(
  insights: InsightRow[],
  monthlyBudget: number,
  today = new Date(),
): AuditFinding[] {
  if (monthlyBudget <= 0) return [];
  const month = today.toISOString().slice(0, 7);
  const monthRows = insights.filter((r) => r.date.startsWith(month));
  const spent = monthRows.reduce((s, r) => s + r.spend, 0);
  const day = today.getUTCDate();
  const daysInMonth = new Date(today.getUTCFullYear(), today.getUTCMonth() + 1, 0).getUTCDate();
  const projected = (spent / Math.max(day, 1)) * daysInMonth;
  const pacePct = (projected / monthlyBudget) * 100;
  if (pacePct < 85 || pacePct > 115) {
    return [
      {
        id: randomUUID(),
        code: "BUDGET_PACING",
        severity: pacePct > 130 ? "high" : "medium",
        title: pacePct > 100 ? "Over-pacing monthly budget" : "Under-pacing monthly budget",
        detail: `Spent ${spent.toFixed(2)} by day ${day}; projected ${projected.toFixed(2)} vs budget ${monthlyBudget} (${pacePct.toFixed(0)}% pace).`,
        estimatedWaste: pacePct > 100 ? projected - monthlyBudget : undefined,
      },
    ];
  }
  return [];
}

export function runFullAudit(opts: {
  report: BlendedProfitSummary;
  insights: InsightRow[];
  monthlyBudget?: number;
}): AuditFinding[] {
  return [
    ...findWastedSpend(opts.report.byCampaign),
    ...findBelowBreakEven(opts.report.byCampaign),
    ...findSpendAnomalies(opts.insights),
    ...findCreativeFatigue(opts.insights),
    ...suggestBudgetReallocation(opts.report),
    ...findBudgetPacing(opts.insights, opts.monthlyBudget ?? 0),
  ].sort((a, b) => severityRank(a.severity) - severityRank(b.severity));
}

function severityRank(s: FindingSeverity): number {
  return { critical: 0, high: 1, medium: 2, low: 3, info: 4 }[s];
}
