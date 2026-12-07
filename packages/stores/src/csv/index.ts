import { readFileSync } from "node:fs";
import type { Order, ProductCost, StoreConnector } from "@roasforge/core";

/**
 * CSV fallback for orders and COGS from any storefront.
 * Orders columns: id,created_at,currency,status,subtotal,shipping,shipping_cost,payment_fees,marketplace_fees,refunded_amount,total,cogs,attributed_campaign_id
 * COGS columns: product_id,sku,name,cogs,currency
 */
export class CsvStoreConnector implements StoreConnector {
  readonly id = "csv" as const;
  readonly displayName = "CSV orders / COGS";
  readonly tier = "csv" as const;

  constructor(
    private readonly opts: { ordersPath?: string; cogsPath?: string } = {},
  ) {}

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    if (!this.opts.ordersPath) return [];
    const text = readFileSync(this.opts.ordersPath, "utf8");
    return parseOrdersCsv(text).filter((o) => {
      const d = o.createdAt.slice(0, 10);
      return d >= range.start && d <= range.end;
    });
  }

  async fetchProductCosts(): Promise<ProductCost[]> {
    if (!this.opts.cogsPath) return [];
    return parseCogsCsv(readFileSync(this.opts.cogsPath, "utf8"));
  }
}

export function parseOrdersCsv(text: string): Order[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
  const i = (n: string) => headers.indexOf(n);
  return lines.slice(1).map((line) => {
    const c = line.split(",").map((x) => x.trim());
    return {
      id: c[i("id")] ?? "",
      storeId: "csv" as const,
      createdAt: c[i("created_at")] ?? "",
      currency: c[i("currency")] || "USD",
      status: (c[i("status")] as Order["status"]) || "unknown",
      subtotal: Number(c[i("subtotal")] ?? 0),
      shipping: Number(c[i("shipping")] ?? 0),
      shippingCost: Number(c[i("shipping_cost")] ?? 0),
      paymentFees: Number(c[i("payment_fees")] ?? 0),
      marketplaceFees: Number(c[i("marketplace_fees")] ?? 0),
      tax: 0,
      discount: 0,
      refundedAmount: Number(c[i("refunded_amount")] ?? 0),
      total: Number(c[i("total")] ?? 0),
      cogs: c[i("cogs")] ? Number(c[i("cogs")]) : undefined,
      attributedCampaignId: c[i("attributed_campaign_id")] || undefined,
      lines: [],
    };
  });
}

export function parseCogsCsv(text: string): ProductCost[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
  const i = (n: string) => headers.indexOf(n);
  return lines.slice(1).map((line) => {
    const c = line.split(",").map((x) => x.trim());
    return {
      productId: c[i("product_id")] ?? "",
      sku: c[i("sku")] || undefined,
      name: c[i("name")] || undefined,
      cogs: Number(c[i("cogs")] ?? 0),
      currency: c[i("currency")] || "USD",
    };
  });
}
