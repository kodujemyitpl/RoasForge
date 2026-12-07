import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import {
  RoasForgeDb,
  generateDemoDataset,
  buildProfitReport,
  runFullAudit,
  loadGuardrails,
  evaluateGuardrails,
  saveTokens,
  loadTokens,
  type ProposedChange,
} from "@roasforge/core";
import { createAdapter } from "@roasforge/adapters";

describe("CLI e2e demo pipeline (offline)", () => {
  let dir: string;
  let dbPath: string;
  let vaultPath: string;
  const prev: Record<string, string | undefined> = {};

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "roasforge-cli-e2e-"));
    dbPath = join(dir, "roasforge.sqlite");
    vaultPath = join(dir, "tokens.vault");
    for (const key of [
      "ROASFORGE_DB_PATH",
      "ROASFORGE_VAULT_PATH",
      "ROASFORGE_VAULT_KEY",
      "GOOGLE_ADS_DEVELOPER_TOKEN",
      "GOOGLE_ADS_ACCESS_TOKEN",
    ]) {
      prev[key] = process.env[key];
    }
    process.env.ROASFORGE_DB_PATH = dbPath;
    process.env.ROASFORGE_VAULT_PATH = vaultPath;
    process.env.ROASFORGE_VAULT_KEY = "vitest-vault-key-not-for-production";
    process.env.GOOGLE_ADS_DEVELOPER_TOKEN = "vitest-dev-token";
    process.env.GOOGLE_ADS_ACCESS_TOKEN = "vitest-access-token";
  });

  afterEach(() => {
    for (const [key, val] of Object.entries(prev)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
    rmSync(dir, { recursive: true, force: true });
  });

  it("seeds demo data, audits, guardrails, dry-run apply, rollback vault", async () => {
    const db = new RoasForgeDb(dbPath);
    const demo = generateDemoDataset(42);
    db.insertInsights(
      demo.insights.map((i) => ({
        date: i.date,
        platform: i.platform,
        accountId: i.accountId,
        campaignId: i.campaignId,
        adSetId: i.adSetId,
        adId: i.adId,
        impressions: i.impressions,
        clicks: i.clicks,
        spend: i.spend,
        currency: i.currency,
        conversions: i.conversions,
        conversionValue: i.conversionValue,
        reach: i.reach,
        frequency: i.frequency,
      })),
    );
    for (const o of demo.orders) {
      db.insertOrder({
        id: o.id,
        storeId: o.storeId,
        createdAt: o.createdAt,
        currency: o.currency,
        status: o.status,
        subtotal: o.subtotal,
        shipping: o.shipping,
        shippingCost: o.shippingCost,
        paymentFees: o.paymentFees,
        marketplaceFees: o.marketplaceFees,
        refundedAmount: o.refundedAmount,
        total: o.total,
        cogs: o.cogs,
        attributedPlatform: o.attributedPlatform,
        attributedCampaignId: o.attributedCampaignId,
        payload: JSON.stringify(o),
      });
    }

    const report = buildProfitReport({
      insights: demo.insights,
      orders: demo.orders,
    });
    expect(report.totalSpend).toBeGreaterThan(0);

    const findings = runFullAudit({
      report,
      insights: demo.insights,
      monthlyBudget: 12000,
    });
    expect(findings.length).toBeGreaterThan(0);

    const withAction = findings.find((f) => f.suggestedAction);
    expect(withAction?.suggestedAction).toBeDefined();

    const change: ProposedChange = {
      id: randomUUID(),
      ...withAction!.suggestedAction!,
      requiresApproval: true,
      createdAt: new Date().toISOString(),
    };

    const guardrails = loadGuardrails(undefined);
    const guard = evaluateGuardrails(change, guardrails, {
      spendLastNDays: 200,
      conversionsLastNDays: 5,
      daysOfData: 14,
      currentBudget: 100,
      proposedBudget: 80,
    });
    expect(typeof guard.allowed).toBe("boolean");

    const adapter = createAdapter("google_ads");
    const applyResult = await adapter.applyChange(change, {
      dryRun: true,
      approved: true,
      idempotencyKey: change.id,
    });
    expect(applyResult.success).toBe(true);
    expect(applyResult.dryRun).toBe(true);

    const rollbackToken = `rb-${randomUUID()}`;
    db.saveRollback(
      rollbackToken,
      change.id,
      change.platform,
      JSON.stringify(change.before ?? {}),
    );
    const row = db.getRollback(rollbackToken);
    expect(row).toBeDefined();
    expect(String(row!.platform)).toBe(change.platform);

    saveTokens({
      platform: "google_ads",
      accessToken: "offline-test-token",
      updatedAt: new Date().toISOString(),
    });
    const loaded = loadTokens("google_ads");
    expect(loaded?.accessToken).toBe("offline-test-token");

    db.close();
  });
});