import type { Order, StoreConnector } from "@roasforge/core";

/**
 * Shoper REST API connector (popular Polish ecommerce platform).
 * Docs: https://developers.shoper.pl/
 */
export class ShoperConnector implements StoreConnector {
  readonly id = "shoper" as const;
  readonly displayName = "Shoper";
  readonly tier = "1" as const;
  readonly docsUrl = "https://developers.shoper.pl/";

  constructor(
    private readonly opts: { shopUrl: string; accessToken: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): ShoperConnector | null {
    if (!env.SHOPER_SHOP_URL || !env.SHOPER_ACCESS_TOKEN) return null;
    return new ShoperConnector({
      shopUrl: env.SHOPER_SHOP_URL.replace(/\/$/, ""),
      accessToken: env.SHOPER_ACCESS_TOKEN,
    });
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const url = new URL(`${this.opts.shopUrl}/webapi/rest/orders`);
    url.searchParams.set("filters", JSON.stringify({
      date_from: range.start,
      date_to: range.end,
    }));
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${this.opts.accessToken}` },
    });
    if (!res.ok) throw new Error(`Shoper ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      list?: Array<Record<string, unknown>>;
    };
    return (json.list ?? []).map((o) => normalizeShoperOrder(o));
  }
}

export function normalizeShoperOrder(o: Record<string, unknown>): Order {
  const statusId = Number(o.status_id ?? 0);
  return {
    id: String(o.order_id ?? o.id),
    storeId: "shoper",
    orderNumber: String(o.order_id ?? o.id),
    createdAt: String(o.date ?? o.created_at ?? ""),
    currency: String(o.currency_id ?? "PLN"),
    status: statusId >= 4 ? "fulfilled" : statusId === 0 ? "cancelled" : "pending",
    subtotal: Number(o.sum ?? o.total ?? 0),
    shipping: Number(o.shipping_cost ?? 0),
    shippingCost: Number(o.shipping_cost ?? 0),
    paymentFees: 0,
    marketplaceFees: 0,
    tax: 0,
    discount: Number(o.discount ?? 0),
    refundedAmount: 0,
    total: Number(o.sum ?? o.total ?? 0),
    attributedCampaignId: o.tracking ? String(o.tracking) : undefined,
    lines: [],
  };
}
