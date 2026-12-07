#!/usr/bin/env node
/**
 * RoasForge MCP server — works with Claude Desktop, Cursor, and any MCP client.
 * Tools never auto-apply writes; apply requires explicit approval flag.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  RoasForgeDb,
  generateDemoDataset,
  buildProfitReport,
  runFullAudit,
  loadGuardrails,
  evaluateGuardrails,
  type InsightRow,
  type Order,
  type ProposedChange,
} from "@roasforge/core";
import { listAdapters, createAdapter } from "@roasforge/adapters";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";

function openDb() {
  const path = process.env.ROASFORGE_DB_PATH ?? "./data/roasforge.sqlite";
  mkdirSync("./data", { recursive: true });
  const db = new RoasForgeDb(path);
  if (db.listInsights().length === 0) {
    const demo = generateDemoDataset();
    db.insertInsights(
      demo.insights.map((i) => ({
        date: i.date,
        platform: i.platform,
        accountId: i.accountId,
        campaignId: i.campaignId,
        adId: i.adId,
        impressions: i.impressions,
        clicks: i.clicks,
        spend: i.spend,
        currency: i.currency,
        conversions: i.conversions,
        conversionValue: i.conversionValue,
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
      });
    }
  }
  return db;
}

function loadData(db: RoasForgeDb): { insights: InsightRow[]; orders: Order[] } {
  const insights = db.listInsights().map((r) => ({
    date: String(r.date),
    platform: r.platform as InsightRow["platform"],
    accountId: String(r.account_id),
    campaignId: r.campaign_id ? String(r.campaign_id) : undefined,
    adId: r.ad_id ? String(r.ad_id) : undefined,
    impressions: Number(r.impressions ?? 0),
    clicks: Number(r.clicks ?? 0),
    spend: Number(r.spend ?? 0),
    currency: String(r.currency ?? "USD"),
    conversions: Number(r.conversions ?? 0),
    conversionValue: Number(r.conversion_value ?? 0),
    frequency: r.frequency != null ? Number(r.frequency) : undefined,
  }));
  const orders = db.listOrders().map((r) => ({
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
    attributedCampaignId: r.attributed_campaign_id
      ? String(r.attributed_campaign_id)
      : undefined,
    lines: [],
  }));
  return { insights, orders };
}

const server = new Server(
  { name: "roasforge", version: "0.1.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "roasforge_platforms",
      description:
        "List supported ad platforms (Google Ads, Meta/Facebook/Instagram Ads, TikTok Ads, Bing/Microsoft Ads, LinkedIn, Amazon, etc.)",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "roasforge_audit",
      description:
        "Run a store-profit audit: POAS, MER, wasted spend, below break-even ROAS, anomalies, creative fatigue",
      inputSchema: {
        type: "object",
        properties: {
          monthlyBudget: { type: "number", description: "Optional monthly budget for pacing" },
        },
      },
    },
    {
      name: "roasforge_plan",
      description:
        "Propose guarded budget/status changes from the audit. Never applies. Dry-run only.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "roasforge_apply",
      description:
        "Apply proposed changes. REQUIRES approved=true. Defaults to dry-run unless dryRun=false.",
      inputSchema: {
        type: "object",
        properties: {
          approved: { type: "boolean" },
          dryRun: { type: "boolean", default: true },
        },
        required: ["approved"],
      },
    },
    {
      name: "roasforge_profit_summary",
      description:
        "Explain POAS vs ROAS and return blended profit metrics for the loaded dataset",
      inputSchema: { type: "object", properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const db = openDb();
  try {
    const name = req.params.name;
    const args = (req.params.arguments ?? {}) as Record<string, unknown>;

    if (name === "roasforge_platforms") {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(listAdapters(), null, 2),
          },
        ],
      };
    }

    const { insights, orders } = loadData(db);
    const report = buildProfitReport({ insights, orders });

    if (name === "roasforge_profit_summary") {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                explainer:
                  "ROAS = revenue/spend (what Google Ads / Meta Ads / TikTok Ads show). POAS = contribution margin/spend after COGS, shipping, fees, refunds. Optimize for POAS.",
                metrics: report.metrics,
                totalSpend: report.totalSpend,
                totalStoreRevenue: report.totalStoreRevenue,
                byPlatform: report.byPlatform,
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    if (name === "roasforge_audit") {
      const findings = runFullAudit({
        report,
        insights,
        monthlyBudget: Number(args.monthlyBudget ?? 12000),
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ metrics: report.metrics, findings }, null, 2),
          },
        ],
      };
    }

    if (name === "roasforge_plan") {
      const findings = runFullAudit({ report, insights, monthlyBudget: 12000 });
      const guardrails = loadGuardrails(process.env.ROASFORGE_GUARDRAILS_PATH);
      const proposals = [];
      for (const f of findings) {
        if (!f.suggestedAction) continue;
        const change: ProposedChange = {
          id: randomUUID(),
          ...f.suggestedAction,
          requiresApproval: true,
          createdAt: new Date().toISOString(),
        };
        const gr = evaluateGuardrails(change, guardrails, {
          spendLastNDays: 200,
          conversionsLastNDays: 20,
          daysOfData: 14,
          currentBudget: 100,
          proposedBudget: 90,
        });
        if (gr.allowed) {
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
            payload: JSON.stringify({ change }),
          });
          proposals.push(change);
        }
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { proposals, note: "Nothing applied. Call roasforge_apply with approved=true." },
              null,
              2,
            ),
          },
        ],
      };
    }

    if (name === "roasforge_apply") {
      if (args.approved !== true) {
        return {
          content: [
            {
              type: "text",
              text: "Refused: set approved=true after human review. RoasForge never auto-applies.",
            },
          ],
          isError: true,
        };
      }
      const dryRun = args.dryRun !== false;
      const rows = db.listProposals("proposed");
      const results = [];
      for (const row of rows) {
        const payload = JSON.parse(String(row.payload)) as { change: ProposedChange };
        const adapter = createAdapter(payload.change.platform);
        const result = await adapter.applyChange(payload.change, {
          dryRun,
          approved: true,
        });
        results.push(result);
      }
      return {
        content: [{ type: "text", text: JSON.stringify({ dryRun, results }, null, 2) }],
      };
    }

    return {
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
      isError: true,
    };
  } finally {
    db.close();
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
