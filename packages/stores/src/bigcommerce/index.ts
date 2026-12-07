import type { Order, StoreConnector } from "@roasforge/core";

/**
 * BigCommerce REST Management API v3 (orders).
 * Docs: https://developer.bigcommerce.com/docs/rest-management/orders
 *
 * Env:
 *   BIGCOMMERCE_STORE_HASH   — store hash from the API path
 *   BIGCOMMERCE_ACCESS_TOKEN — X-Auth-Token for the app
 */
export class BigCommerceConnector implements StoreConnector {
  readonly id = "bigcommerce" as const;
  readonly displayName = "BigCommerce";
  readonly tier = "1" as const;
  readonly docsUrl = "https://developer.bigcommerce.com/docs/rest-management";

  constructor(
    private readonly opts: { storeHash: string; accessToken: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): BigCommerceConnector | null {
    if (!env.BIGCOMMERCE_STORE_HASH || !env.BIGCOMMERCE_ACCESS_TOKEN) {
      return null;
    }
    return new BigCommerceConnector({
      storeHash: env.BIGCOMMERCE_STORE_HASH,
      accessToken: env.BIGCOMMERCE_ACCESS_TOKEN,
    });
  }

  private apiUrl(path: string, search?: URLSearchParams): string {
    const base = `https://api.bigcommerce.com/stores/${this.opts.storeHash}/v3${path}`;
    return search?.toString() ? `${base}?${search}` : base;
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const params = new URLSearchParams();
    params.set("min_date_created", `${range.start}T00:00:00Z`);
    params.set("max_date_created", `${range.end}T23:59:59Z`);
    params.set("limit", "100");

    const res = await fetch(this.apiUrl("/orders", params), {
      headers: {
        "X-Auth-Token": this.opts.accessToken,
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`BigCommerce ${res.status}: ${await res.text()}`);
    }
    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
    return (json.data ?? []).map((o) => normalizeBigCommerceOrder(o));
  }
}

function num(v: unknown): number {
  return Number(v ?? 0) || 0;
}

export function normalizeBigCommerceOrder(o: Record<string, unknown>): Order {
  const currency = String(o.currency_code ?? o.default_currency_code ?? "USD");
  const subtotal = num(o.subtotal_inc_tax ?? o.subtotal_ex_tax);
  const shipping = num(o.shipping_cost_inc_tax ?? o.base_shipping_cost);
  const shippingCost = num(o.shipping_cost_ex_tax ?? o.base_shipping_cost);
  const total = num(o.total_inc_tax ?? o.total_ex_tax);
  const refunded = num(o.refunded_amount ?? o.refund_total);
  const paymentFees = num(o.payment_provider_fee ?? o.paypal_fee);
  const marketplaceFees = num(o.marketplace_fees ?? o.mp_fees);

  const statusId = Number(o.status_id ?? 0);
  const status = mapBigCommerceStatus(statusId, refunded, total);

  const staffNotes = String(o.staff_notes ?? "");
  const utm = parseStaffUtm(staffNotes);

  const products =
    (o.products as { url?: string; resource?: Array<Record<string, unknown>> } | undefined)
      ?.resource ?? (o.line_items as Array<Record<string, unknown>> | undefined) ?? [];

  return {
    id: String(o.id),
    storeId: "bigcommerce",
    orderNumber: String(o.id),
    createdAt: String(o.date_created ?? o.date_modified ?? ""),
    currency,
    status,
    subtotal,
    shipping,
    shippingCost,
    paymentFees: paymentFees || num(o.handling_cost_inc_tax),
    marketplaceFees,
    tax: num(o.total_tax ?? o.tax_total),
    discount: num(o.discount_amount ?? o.coupon_discount),
    refundedAmount: refunded,
    total,
    utmSource: utm.source ?? stringMeta(o, "utm_source"),
    utmMedium: utm.medium ?? stringMeta(o, "utm_medium"),
    utmCampaign: utm.campaign ?? stringMeta(o, "utm_campaign"),
    attributedCampaignId: utm.campaign ?? stringMeta(o, "utm_campaign"),
    lines: products.map((p) => ({
      productId: String(p.product_id ?? p.id ?? p.sku),
      sku: p.sku ? String(p.sku) : undefined,
      name: String(p.name ?? p.product_name ?? ""),
      quantity: num(p.quantity) || 1,
      unitPrice: num(p.price_inc_tax ?? p.base_price),
      discount: num(p.discount_amount),
      tax: num(p.total_tax),
    })),
  };
}

function stringMeta(o: Record<string, unknown>, key: string): string | undefined {
  const meta = o.customer_message as string | undefined;
  if (meta?.includes(key)) return undefined;
  const v = o[key];
  return v != null ? String(v) : undefined;
}

function parseStaffUtm(notes: string): {
  source?: string;
  medium?: string;
  campaign?: string;
} {
  const pick = (label: string) => {
    const m = notes.match(new RegExp(`${label}=([^\\s;]+)`, "i"));
    return m?.[1];
  };
  return {
    source: pick("utm_source"),
    medium: pick("utm_medium"),
    campaign: pick("utm_campaign"),
  };
}

function mapBigCommerceStatus(
  statusId: number,
  refunded: number,
  total: number,
): Order["status"] {
  if (refunded > 0 && refunded >= total) return "refunded";
  if (refunded > 0) return "partially_refunded";
  if (statusId === 5 || statusId === 10) return "cancelled";
  if (statusId === 11 || statusId === 9) return "fulfilled";
  if (statusId === 2 || statusId === 8) return "paid";
  if (statusId === 1) return "pending";
  return "unknown";
}