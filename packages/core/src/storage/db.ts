import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export interface AuditLogEntry {
  id: string;
  ts: string;
  action: string;
  platform?: string;
  entityId?: string;
  dryRun: number;
  approved: number;
  payload: string;
  result: string;
  rollbackToken?: string;
}

export class RoasForgeDb {
  readonly db: Database.Database;

  constructor(path: string) {
    mkdirSync(dirname(path), { recursive: true });
    this.db = new Database(path);
    this.db.pragma("journal_mode = WAL");
    this.migrate();
  }

  private migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS insights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        platform TEXT NOT NULL,
        account_id TEXT NOT NULL,
        campaign_id TEXT,
        adset_id TEXT,
        ad_id TEXT,
        impressions REAL NOT NULL DEFAULT 0,
        clicks REAL NOT NULL DEFAULT 0,
        spend REAL NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'USD',
        conversions REAL NOT NULL DEFAULT 0,
        conversion_value REAL NOT NULL DEFAULT 0,
        reach REAL,
        frequency REAL,
        UNIQUE(date, platform, account_id, campaign_id, adset_id, ad_id)
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        currency TEXT NOT NULL,
        status TEXT NOT NULL,
        subtotal REAL NOT NULL,
        shipping REAL DEFAULT 0,
        shipping_cost REAL DEFAULT 0,
        payment_fees REAL DEFAULT 0,
        marketplace_fees REAL DEFAULT 0,
        refunded_amount REAL DEFAULT 0,
        total REAL NOT NULL,
        cogs REAL,
        attributed_platform TEXT,
        attributed_campaign_id TEXT,
        payload TEXT
      );

      CREATE TABLE IF NOT EXISTS audit_log (
        id TEXT PRIMARY KEY,
        ts TEXT NOT NULL,
        action TEXT NOT NULL,
        platform TEXT,
        entity_id TEXT,
        dry_run INTEGER NOT NULL DEFAULT 1,
        approved INTEGER NOT NULL DEFAULT 0,
        payload TEXT NOT NULL,
        result TEXT NOT NULL,
        rollback_token TEXT
      );

      CREATE TABLE IF NOT EXISTS proposals (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        platform TEXT NOT NULL,
        account_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        action TEXT NOT NULL,
        description TEXT NOT NULL,
        rationale TEXT NOT NULL,
        payload TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'proposed'
      );

      CREATE TABLE IF NOT EXISTS rollbacks (
        token TEXT PRIMARY KEY,
        change_id TEXT NOT NULL,
        platform TEXT NOT NULL,
        snapshot TEXT NOT NULL,
        created_at TEXT NOT NULL,
        used_at TEXT
      );
    `);
  }

  insertInsights(
    rows: Array<{
      date: string;
      platform: string;
      accountId: string;
      campaignId?: string;
      adSetId?: string;
      adId?: string;
      impressions: number;
      clicks: number;
      spend: number;
      currency: string;
      conversions: number;
      conversionValue: number;
      reach?: number;
      frequency?: number;
    }>,
  ) {
    const stmt = this.db.prepare(`
      INSERT INTO insights (
        date, platform, account_id, campaign_id, adset_id, ad_id,
        impressions, clicks, spend, currency, conversions, conversion_value, reach, frequency
      ) VALUES (
        @date, @platform, @accountId, @campaignId, @adSetId, @adId,
        @impressions, @clicks, @spend, @currency, @conversions, @conversionValue, @reach, @frequency
      )
      ON CONFLICT(date, platform, account_id, campaign_id, adset_id, ad_id) DO UPDATE SET
        impressions=excluded.impressions,
        clicks=excluded.clicks,
        spend=excluded.spend,
        conversions=excluded.conversions,
        conversion_value=excluded.conversion_value,
        reach=excluded.reach,
        frequency=excluded.frequency
    `);
    const tx = this.db.transaction((items: typeof rows) => {
      for (const r of items) {
        stmt.run({
          date: r.date,
          platform: r.platform,
          accountId: r.accountId,
          // Empty strings (not NULL) so UNIQUE works under SQLite NULL-semantics.
          campaignId: r.campaignId ?? "",
          adSetId: r.adSetId ?? "",
          adId: r.adId ?? "",
          impressions: r.impressions,
          clicks: r.clicks,
          spend: r.spend,
          currency: r.currency,
          conversions: r.conversions,
          conversionValue: r.conversionValue,
          reach: r.reach ?? null,
          frequency: r.frequency ?? null,
        });
      }
    });
    tx(rows);
  }

  listInsights() {
    return this.db
      .prepare(`SELECT * FROM insights ORDER BY date ASC`)
      .all() as Array<Record<string, unknown>>;
  }

  insertOrder(order: {
    id: string;
    storeId: string;
    createdAt: string;
    currency: string;
    status: string;
    subtotal: number;
    shipping: number;
    shippingCost: number;
    paymentFees: number;
    marketplaceFees: number;
    refundedAmount: number;
    total: number;
    cogs?: number;
    attributedPlatform?: string;
    attributedCampaignId?: string;
    payload?: string;
  }) {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO orders (
          id, store_id, created_at, currency, status, subtotal, shipping, shipping_cost,
          payment_fees, marketplace_fees, refunded_amount, total, cogs,
          attributed_platform, attributed_campaign_id, payload
        ) VALUES (
          @id, @storeId, @createdAt, @currency, @status, @subtotal, @shipping, @shippingCost,
          @paymentFees, @marketplaceFees, @refundedAmount, @total, @cogs,
          @attributedPlatform, @attributedCampaignId, @payload
        )`,
      )
      .run({
        id: order.id,
        storeId: order.storeId,
        createdAt: order.createdAt,
        currency: order.currency,
        status: order.status,
        subtotal: order.subtotal,
        shipping: order.shipping,
        shippingCost: order.shippingCost,
        paymentFees: order.paymentFees,
        marketplaceFees: order.marketplaceFees,
        refundedAmount: order.refundedAmount,
        total: order.total,
        cogs: order.cogs ?? null,
        attributedPlatform: order.attributedPlatform ?? null,
        attributedCampaignId: order.attributedCampaignId ?? null,
        payload: order.payload ?? null,
      });
  }

  listOrders() {
    return this.db.prepare(`SELECT * FROM orders ORDER BY created_at ASC`).all() as Array<
      Record<string, unknown>
    >;
  }

  appendAudit(entry: AuditLogEntry) {
    this.db
      .prepare(
        `INSERT INTO audit_log (
          id, ts, action, platform, entity_id, dry_run, approved, payload, result, rollback_token
        ) VALUES (
          @id, @ts, @action, @platform, @entityId, @dryRun, @approved, @payload, @result, @rollbackToken
        )`,
      )
      .run({
        id: entry.id,
        ts: entry.ts,
        action: entry.action,
        platform: entry.platform ?? null,
        entityId: entry.entityId ?? null,
        dryRun: entry.dryRun,
        approved: entry.approved,
        payload: entry.payload,
        result: entry.result,
        rollbackToken: entry.rollbackToken ?? null,
      });
  }

  listAudit(limit = 100) {
    return this.db
      .prepare(`SELECT * FROM audit_log ORDER BY ts DESC LIMIT ?`)
      .all(limit) as Array<Record<string, unknown>>;
  }

  saveProposal(p: {
    id: string;
    createdAt: string;
    platform: string;
    accountId: string;
    entityType: string;
    entityId: string;
    action: string;
    description: string;
    rationale: string;
    payload: string;
    status?: string;
  }) {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO proposals (
          id, created_at, platform, account_id, entity_type, entity_id, action,
          description, rationale, payload, status
        ) VALUES (
          @id, @createdAt, @platform, @accountId, @entityType, @entityId, @action,
          @description, @rationale, @payload, @status
        )`,
      )
      .run({ ...p, status: p.status ?? "proposed" });
  }

  listProposals(status?: string) {
    if (status) {
      return this.db
        .prepare(`SELECT * FROM proposals WHERE status = ? ORDER BY created_at DESC`)
        .all(status) as Array<Record<string, unknown>>;
    }
    return this.db
      .prepare(`SELECT * FROM proposals ORDER BY created_at DESC`)
      .all() as Array<Record<string, unknown>>;
  }

  saveRollback(token: string, changeId: string, platform: string, snapshot: string) {
    this.db
      .prepare(
        `INSERT INTO rollbacks (token, change_id, platform, snapshot, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(token, changeId, platform, snapshot, new Date().toISOString());
  }

  getRollback(token: string) {
    return this.db.prepare(`SELECT * FROM rollbacks WHERE token = ?`).get(token) as
      | Record<string, unknown>
      | undefined;
  }

  markRollbackUsed(token: string) {
    this.db
      .prepare(`UPDATE rollbacks SET used_at = ? WHERE token = ?`)
      .run(new Date().toISOString(), token);
  }

  close() {
    this.db.close();
  }
}
