import type { Order, StoreConnector } from "@roasforge/core";

/**
 * WooCommerce REST API connector (v3).
 * Docs: https://woocommerce.github.io/woocommerce-rest-api-docs/
 */
export class WooCommerceConnector implements StoreConnector {
  readonly id = "woocommerce" as const;
  readonly displayName = "WooCommerce";
  readonly tier = "1" as const;
  readonly docsUrl = "https://woocommerce.github.io/woocommerce-rest-api-docs/";

  constructor(
    private readonly opts: {
      url: string;
      consumerKey: string;
      consumerSecret: string;
    },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): WooCommerceConnector | null {
    if (!env.WOOCOMMERCE_URL || !env.WOOCOMMERCE_CONSUMER_KEY || !env.WOOCOMMERCE_CONSUMER_SECRET) {
      return null;
    }
    return new WooCommerceConnector({
      url: env.WOOCOMMERCE_URL.replace(/\/$/, ""),
      consumerKey: env.WOOCOMMERCE_CONSUMER_KEY,
      consumerSecret: env.WOOCOMMERCE_CONSUMER_SECRET,
    });
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const auth = Buffer.from(
      `${this.opts.consumerKey}:${this.opts.consumerSecret}`,
    ).toString("base64");
    const url = new URL(`${this.opts.url}/wp-json/wc/v3/orders`);
    url.searchParams.set("after", `${range.start}T00:00:00`);
    url.searchParams.set("before", `${range.end}T23:59:59`);
    url.searchParams.set("per_page", "100");
    const res = await fetch(url, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!res.ok) throw new Error(`WooCommerce ${res.status}: ${await res.text()}`);
    const data = (await res.json()) as Array<Record<string, unknown>>;
    return data.map((o) => normalizeWooOrder(o));
  }
}

export function normalizeWooOrder(o: Record<string, unknown>): Order {
  const lineItems = (o.line_items as Array<Record<string, unknown>> | undefined) ?? [];
  const meta = (o.meta_data as Array<{ key: string; value: string }> | undefined) ?? [];
  const metaGet = (k: string) => meta.find((m) => m.key === k)?.value;
  const feeLines =
    (o.fee_lines as Array<{ total?: string; name?: string }> | undefined) ?? [];
  const paymentFees = feeLines.reduce((s, f) => s + Math.abs(Number(f.total ?? 0)), 0);
  const refundedAmount = Number(
    ((o.refunds as Array<{ total: string }> | undefined) ?? []).reduce(
      (s, r) => s + Math.abs(Number(r.total ?? 0)),
      0,
    ),
  );
  const total = Number(o.total ?? 0);
  const statusRaw = String(o.status ?? "unknown");
  const status =
    statusRaw === "refunded"
      ? "refunded"
      : refundedAmount > 0 && refundedAmount < total
        ? "partially_refunded"
        : statusRaw === "completed" || statusRaw === "processing"
          ? "fulfilled"
          : statusRaw === "cancelled"
            ? "cancelled"
            : statusRaw === "pending" || statusRaw === "on-hold"
              ? "pending"
              : statusRaw === "paid"
                ? "paid"
                : "unknown";
  return {
    id: String(o.id),
    storeId: "woocommerce",
    orderNumber: String(o.number ?? o.id),
    createdAt: String(o.date_created_gmt ?? o.date_created ?? ""),
    currency: String(o.currency ?? "USD"),
    status,
    subtotal: Number(o.total ?? 0) - Number(o.shipping_total ?? 0),
    shipping: Number(o.shipping_total ?? 0),
    shippingCost: Number(o.shipping_total ?? 0),
    paymentFees,
    marketplaceFees: 0,
    tax: Number(o.total_tax ?? 0),
    discount: Number(o.discount_total ?? 0),
    refundedAmount,
    total,
    utmSource: metaGet("utm_source"),
    utmMedium: metaGet("utm_medium"),
    utmCampaign: metaGet("utm_campaign"),
    attributedCampaignId: metaGet("utm_campaign"),
    lines: lineItems.map((l) => ({
      productId: String(l.product_id ?? l.sku ?? ""),
      sku: l.sku ? String(l.sku) : undefined,
      name: String(l.name ?? ""),
      quantity: Number(l.quantity ?? 1),
      unitPrice: Number(l.price ?? 0),
      discount: 0,
      tax: Number(l.total_tax ?? 0),
    })),
  };
}
