import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RoasForgeDb } from "./db.js";

describe("RoasForgeDb", () => {
  let dir: string;
  let db: RoasForgeDb;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rf-db-"));
    db = new RoasForgeDb(join(dir, "t.sqlite"));
  });

  afterEach(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("upserts insights and lists them", () => {
    db.insertInsights([
      {
        date: "2026-12-01",
        platform: "google_ads",
        accountId: "a1",
        campaignId: "c1",
        impressions: 10,
        clicks: 2,
        spend: 5,
        currency: "USD",
        conversions: 1,
        conversionValue: 20,
      },
    ]);
    db.insertInsights([
      {
        date: "2026-12-01",
        platform: "google_ads",
        accountId: "a1",
        campaignId: "c1",
        impressions: 99,
        clicks: 9,
        spend: 15,
        currency: "USD",
        conversions: 2,
        conversionValue: 40,
      },
    ]);
    const rows = db.listInsights();
    expect(rows).toHaveLength(1);
    expect(Number(rows[0]!.impressions)).toBe(99);
  });

  it("stores orders, proposals, audit, and rollbacks", () => {
    db.insertOrder({
      id: "o1",
      storeId: "shopify",
      createdAt: "2026-12-01T00:00:00Z",
      currency: "USD",
      status: "paid",
      subtotal: 100,
      shipping: 10,
      shippingCost: 8,
      paymentFees: 3,
      marketplaceFees: 0,
      refundedAmount: 0,
      total: 110,
      cogs: 40,
      attributedCampaignId: "c1",
    });
    expect(db.listOrders()).toHaveLength(1);

    db.saveProposal({
      id: "p1",
      createdAt: new Date().toISOString(),
      platform: "meta_ads",
      accountId: "a",
      entityType: "campaign",
      entityId: "c",
      action: "pause_campaign",
      description: "pause",
      rationale: "waste",
      payload: "{}",
    });
    expect(db.listProposals()).toHaveLength(1);
    expect(db.listProposals("proposed")).toHaveLength(1);

    db.appendAudit({
      id: "aud1",
      ts: new Date().toISOString(),
      action: "pause_campaign",
      platform: "meta_ads",
      entityId: "c",
      dryRun: 1,
      approved: 1,
      payload: "{}",
      result: "{}",
      rollbackToken: "rb1",
    });
    expect(db.listAudit(10)).toHaveLength(1);

    db.saveRollback("rb1", "p1", "meta_ads", "{}");
    expect(db.getRollback("rb1")?.token).toBe("rb1");
    db.markRollbackUsed("rb1");
    expect(db.getRollback("rb1")?.used_at).toBeTruthy();
  });
});
