import { Command } from "commander";
import { mkdirSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import {
  RoasForgeDb,
  generateDemoDataset,
  buildProfitReport,
  runFullAudit,
  loadGuardrails,
  evaluateGuardrails,
  type ProposedChange,
  type InsightRow,
  type Order,
  isRoasForgeError,
} from "@roasforge/core";
import { listAdapters, createAdapter, parseInsightsCsv } from "@roasforge/adapters";
import { runDoctor } from "./commands/doctor.js";
import { runConnect } from "./commands/connect.js";
import { formatRoasForgeError } from "./format-error.js";
import { STORE_META } from "@roasforge/stores";
import type { PlatformId } from "@roasforge/core";
import { readFileSync } from "node:fs";

function dbPath() {
  return process.env.ROASFORGE_DB_PATH ?? "./data/roasforge.sqlite";
}

function openDb() {
  return new RoasForgeDb(dbPath());
}

function insightsFromDb(db: RoasForgeDb): InsightRow[] {
  return db.listInsights().map((r) => ({
    date: String(r.date),
    platform: r.platform as InsightRow["platform"],
    accountId: String(r.account_id),
    campaignId: r.campaign_id ? String(r.campaign_id) : undefined,
    adSetId: r.adset_id ? String(r.adset_id) : undefined,
    adId: r.ad_id ? String(r.ad_id) : undefined,
    impressions: Number(r.impressions ?? 0),
    clicks: Number(r.clicks ?? 0),
    spend: Number(r.spend ?? 0),
    currency: String(r.currency ?? "USD"),
    conversions: Number(r.conversions ?? 0),
    conversionValue: Number(r.conversion_value ?? 0),
    reach: r.reach != null ? Number(r.reach) : undefined,
    frequency: r.frequency != null ? Number(r.frequency) : undefined,
  }));
}

function ordersFromDb(db: RoasForgeDb): Order[] {
  return db.listOrders().map((r) => ({
    id: String(r.id),
    storeId: (r.store_id as Order["storeId"]) ?? "csv",
    createdAt: String(r.created_at),
    currency: String(r.currency ?? "USD"),
    status: (r.status as Order["status"]) ?? "unknown",
    subtotal: Number(r.subtotal ?? 0),
    shipping: Number(r.shipping ?? 0),
    shippingCost: Number(r.shipping_cost ?? 0),
    paymentFees: Number(r.payment_fees ?? 0),
    marketplaceFees: Number(r.marketplace_fees ?? 0),
    tax: 0,
    discount: 0,
    refundedAmount: Number(r.refunded_amount ?? 0),
    total: Number(r.total ?? 0),
    cogs: r.cogs != null ? Number(r.cogs) : undefined,
    attributedPlatform: r.attributed_platform
      ? String(r.attributed_platform)
      : undefined,
    attributedCampaignId: r.attributed_campaign_id
      ? String(r.attributed_campaign_id)
      : undefined,
    lines: [],
  }));
}

function seedDemo(db: RoasForgeDb) {
  const demo = generateDemoDataset();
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
  return demo;
}

export async function runCli(argv: string[]) {
  const program = new Command();
  program
    .name("roasforge")
    .description(
      "Optimize Google Ads, Meta Ads, TikTok Ads & 30+ channels for store profit (POAS), not vanity ROAS.",
    )
    .version("0.2.0");

  program
    .command("demo")
    .description("Seed synthetic multi-channel data and print a profit audit")
    .option("--json", "Emit JSON")
    .action((opts: { json?: boolean }) => {
      mkdirSync("./data", { recursive: true });
      const path = dbPath();
      if (existsSync(path)) {
        try {
          unlinkSync(path);
        } catch {
          /* ignore */
        }
      }
      const db = openDb();
      const demo = seedDemo(db);
      const report = buildProfitReport({
        insights: demo.insights,
        orders: demo.orders,
      });
      const findings = runFullAudit({
        report,
        insights: demo.insights,
        monthlyBudget: 12000,
      });
      writeFileSync(
        join("./data", "demo-report.json"),
        JSON.stringify({ report, findings }, null, 2),
      );
      if (opts.json) {
        console.log(JSON.stringify({ report, findings }, null, 2));
      } else {
        console.log(`\nRoasForge demo ready → ${path}`);
        console.log(
          `Blended MER: ${(report.metrics.mer ?? 0).toFixed(2)} | POAS: ${(report.metrics.poas ?? 0).toFixed(2)} | ROAS: ${(report.metrics.roas ?? 0).toFixed(2)}`,
        );
        console.log(
          `Spend: ${report.totalSpend.toFixed(2)} | Store revenue: ${report.totalStoreRevenue.toFixed(2)} | Profit after ads: ${report.metrics.profitAfterAds.toFixed(2)}`,
        );
        console.log(`\nTop findings (${findings.length}):`);
        for (const f of findings.slice(0, 8)) {
          console.log(`  [${f.severity}] ${f.title}`);
          console.log(`    ${f.detail}`);
        }
        console.log(
          `\nNext: docker compose up   OR   pnpm --filter @roasforge/dashboard dev`,
        );
        console.log(`      roasforge audit | roasforge plan | roasforge apply --approve`);
      }
      db.close();
    });

  program
    .command("doctor")
    .description("Validate configured ad platforms and store connections (no secrets printed)")
    .option("--platform <id>", "Check one platform or store id")
    .option("--json", "Emit JSON")
    .action(async (opts: { platform?: string; json?: boolean }) => {
      const code = await runDoctor(opts);
      if (code !== 0) process.exitCode = code;
    });

  program
    .command("connect")
    .description("Guided setup for an ad platform (env hints + optional vault token save)")
    .argument("<platform>", "Platform id or alias (e.g. google_ads, meta, tiktok)")
    .option("--token <token>", "Access token to save (skips prompt)")
    .option("--account-id <id>", "Default ad account id for vault metadata")
    .option("--no-save", "Show setup steps only; do not prompt or save token")
    .action(
      async (
        platform: string,
        opts: { token?: string; accountId?: string; save?: boolean },
      ) => {
        const code = await runConnect(platform, opts);
        if (code !== 0) process.exitCode = code;
      },
    );

  program
    .command("platforms")
    .description("List supported ad platforms")
    .action(() => {
      console.log("Platform | Maturity | API | Capabilities");
      console.log("---|---|---|---");
      for (const a of listAdapters()) {
        console.log(
          `${a.displayName} | ${a.maturity} | ${a.apiVersion ?? "n/a"} | ${a.capabilities.join(", ")}`,
        );
      }
      console.log("\nStores:");
      for (const s of STORE_META) {
        console.log(
          `  ${s.displayName} (${s.maturity}; liveVerified=${s.liveAccountVerified})`,
        );
      }
    });

  program
    .command("audit")
    .description("Run profit audit (wasted spend, below break-even, anomalies)")
    .option("--json", "Emit JSON")
    .option("--monthly-budget <n>", "Monthly budget for pacing", "12000")
    .action((opts: { json?: boolean; monthlyBudget: string }) => {
      const db = openDb();
      const insights = insightsFromDb(db);
      const orders = ordersFromDb(db);
      if (insights.length === 0) {
        console.error("No insights in DB. Run: roasforge demo");
        process.exitCode = 1;
        db.close();
        return;
      }
      const report = buildProfitReport({ insights, orders });
      const findings = runFullAudit({
        report,
        insights,
        monthlyBudget: Number(opts.monthlyBudget),
      });
      if (opts.json) {
        console.log(JSON.stringify({ report, findings }, null, 2));
      } else {
        console.log("=== RoasForge Profit Audit ===");
        console.log(
          `POAS ${(report.metrics.poas ?? 0).toFixed(2)} | MER ${(report.metrics.mer ?? 0).toFixed(2)} | Platform ROAS ${(report.metrics.roas ?? 0).toFixed(2)} | Break-even ROAS ${(report.metrics.breakEvenRoas ?? 0).toFixed(2)}`,
        );
        console.log(
          `Contribution margin: ${report.metrics.contributionMargin.toFixed(2)} | After ads: ${report.metrics.profitAfterAds.toFixed(2)}`,
        );
        console.log(`\nFindings (${findings.length}):`);
        for (const f of findings) {
          console.log(`\n[${f.severity}] ${f.code} — ${f.title}`);
          console.log(`  ${f.detail}`);
          if (f.estimatedWaste != null) {
            console.log(`  Est. waste: ${f.estimatedWaste.toFixed(2)}`);
          }
        }
      }
      db.close();
    });

  program
    .command("plan")
    .description("Propose guarded changes from audit (dry-run, never auto-applies)")
    .option("--json", "Emit JSON")
    .action((opts: { json?: boolean }) => {
      const db = openDb();
      const insights = insightsFromDb(db);
      const orders = ordersFromDb(db);
      const report = buildProfitReport({ insights, orders });
      const findings = runFullAudit({ report, insights, monthlyBudget: 12000 });
      const guardrails = loadGuardrails(process.env.ROASFORGE_GUARDRAILS_PATH);
      const proposals: ProposedChange[] = [];

      for (const f of findings) {
        if (!f.suggestedAction) continue;
        const change: ProposedChange = {
          id: randomUUID(),
          ...f.suggestedAction,
          requiresApproval: true,
          createdAt: new Date().toISOString(),
        };
        const spend = report.byCampaign.find((c) => c.campaignId === change.entityId)?.spend ?? 100;
        const result = evaluateGuardrails(change, guardrails, {
          spendLastNDays: spend,
          conversionsLastNDays: 20,
          daysOfData: 14,
          currentBudget: 100,
          proposedBudget:
            change.action === "set_budget" && change.after.dailyBudgetDeltaPct
              ? 100 * (1 + Number(change.after.dailyBudgetDeltaPct) / 100)
              : 100,
        });
        db.saveProposal({
          id: change.id,
          createdAt: change.createdAt!,
          platform: change.platform,
          accountId: change.accountId,
          entityType: change.entityType,
          entityId: change.entityId,
          action: change.action,
          description: change.description,
          rationale: change.rationale,
          payload: JSON.stringify({ change, guardrails: result }),
          status: result.allowed ? "proposed" : "blocked",
        });
        if (result.allowed) proposals.push(change);
        else if (!opts.json) {
          console.log(`Blocked: ${change.description}`);
          for (const v of result.violations) console.log(`  - ${v.code}: ${v.message}`);
        }
      }

      if (opts.json) {
        console.log(JSON.stringify({ proposals }, null, 2));
      } else {
        console.log(`Proposed ${proposals.length} change(s) (dry-run). Review then:`);
        console.log(`  roasforge apply --approve`);
        for (const p of proposals) {
          console.log(`\n• [${p.platform}] ${p.action} → ${p.entityId}`);
          console.log(`  ${p.description}`);
          console.log(`  Why: ${p.rationale}`);
        }
      }
      db.close();
    });

  program
    .command("apply")
    .description("Apply previously proposed changes (requires --approve; dry-run by default)")
    .option("--approve", "Explicit approval to apply", false)
    .option("--force-write", "Set dryRun=false (still needs --approve)", false)
    .action(async (opts: { approve?: boolean; forceWrite?: boolean }) => {
      const db = openDb();
      const guardrails = loadGuardrails(process.env.ROASFORGE_GUARDRAILS_PATH);
      const dryRun =
        process.env.ROASFORGE_DRY_RUN !== "false" && !opts.forceWrite
          ? true
          : guardrails.dryRunDefault && !opts.forceWrite;
      const rows = db.listProposals("proposed");
      if (!opts.approve) {
        console.error("Refusing to apply without --approve. Safety first.");
        process.exitCode = 1;
        db.close();
        return;
      }
      if (rows.length === 0) {
        console.log("No proposals. Run: roasforge plan");
        db.close();
        return;
      }
      for (const row of rows) {
        const payload = JSON.parse(String(row.payload)) as {
          change: ProposedChange;
        };
        const change = payload.change;
        const adapter = createAdapter(change.platform);
        let result;
        try {
          result = await adapter.applyChange(change, {
            dryRun,
            approved: true,
            idempotencyKey: change.id,
          });
        } catch (err) {
          if (isRoasForgeError(err)) {
            console.error(`FAIL ${formatRoasForgeError(err)}`);
            process.exitCode = 1;
            continue;
          }
          throw err;
        }
        db.appendAudit({
          id: randomUUID(),
          ts: new Date().toISOString(),
          action: change.action,
          platform: change.platform,
          entityId: change.entityId,
          dryRun: result.dryRun ? 1 : 0,
          approved: 1,
          payload: JSON.stringify(change),
          result: JSON.stringify(result),
          rollbackToken: result.rollbackToken,
        });
        if (result.rollbackToken) {
          db.saveRollback(
            result.rollbackToken,
            change.id,
            change.platform,
            JSON.stringify(change.before ?? {}),
          );
        }
        console.log(
          `${result.success ? "OK" : "FAIL"} [${result.dryRun ? "dry-run" : "LIVE"}] ${result.message}`,
        );
      }
      db.close();
    });

  program
    .command("import")
    .description("Import insights CSV for any platform (Tier 3 workaround)")
    .requiredOption("--file <path>", "CSV path")
    .option("--platform <id>", "Default platform id", "csv")
    .action((opts: { file: string; platform: string }) => {
      const db = openDb();
      const text = readFileSync(opts.file, "utf8");
      const rows = parseInsightsCsv(text, opts.platform as PlatformId);
      db.insertInsights(
        rows.map((i) => ({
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
      console.log(`Imported ${rows.length} insight rows from ${opts.file}`);
      db.close();
    });

  program
    .command("rollback")
    .argument("<token>", "Rollback token from apply/audit log")
    .option("--approve", "Explicit approval", false)
    .action(async (token: string, opts: { approve?: boolean }) => {
      if (!opts.approve) {
        console.error("Pass --approve to rollback.");
        process.exitCode = 1;
        return;
      }
      const db = openDb();
      const row = db.getRollback(token);
      if (!row) {
        console.error("Unknown rollback token");
        process.exitCode = 1;
        db.close();
        return;
      }
      const adapter = createAdapter(String(row.platform));
      let result;
      try {
        result = await adapter.rollback(token);
      } catch (err) {
        if (isRoasForgeError(err)) {
          console.error(formatRoasForgeError(err));
          process.exitCode = 1;
          db.close();
          return;
        }
        throw err;
      }
      db.markRollbackUsed(token);
      db.appendAudit({
        id: randomUUID(),
        ts: new Date().toISOString(),
        action: "rollback",
        platform: String(row.platform),
        dryRun: result.dryRun ? 1 : 0,
        approved: 1,
        payload: JSON.stringify(row),
        result: JSON.stringify(result),
        rollbackToken: token,
      });
      console.log(result.message);
      db.close();
    });

  await program.parseAsync(argv);
}
