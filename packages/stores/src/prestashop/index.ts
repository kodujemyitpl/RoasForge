import type { Order, StoreConnector } from "@roasforge/core";

/**
 * PrestaShop Webservice API (orders resource).
 * Docs: https://devdocs.prestashop-project.org/8/webservice/
 *
 * Env:
 *   PRESTASHOP_URL      — shop origin, e.g. https://shop.example.com
 *   PRESTASHOP_API_KEY  — webservice key (Basic auth user, empty password)
 */
export class PrestaShopConnector implements StoreConnector {
  readonly id = "prestashop" as const;
  readonly displayName = "PrestaShop";
  readonly tier = "1" as const;
  readonly docsUrl = "https://devdocs.prestashop-project.org/";

  constructor(
    private readonly opts: { shopUrl: string; apiKey: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): PrestaShopConnector | null {
    if (!env.PRESTASHOP_URL || !env.PRESTASHOP_API_KEY) return null;
    return new PrestaShopConnector({
      shopUrl: env.PRESTASHOP_URL.replace(/\/$/, ""),
      apiKey: env.PRESTASHOP_API_KEY,
    });
  }

  private authHeader(): string {
    return `Basic ${Buffer.from(`${this.opts.apiKey}:`).toString("base64")}`;
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const url = new URL(`${this.opts.shopUrl}/api/orders`);
    url.searchParams.set(
      "filter[date_add]",
      `[${range.start} 00:00:00|${range.end} 23:59:59]`,
    );
    url.searchParams.set("display", "full");
    url.searchParams.set("output_format", "JSON");

    const res = await fetch(url, {
      headers: {
        Authorization: this.authHeader(),
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`PrestaShop ${res.status}: ${await res.text()}`);
    }
    const json = (await res.json()) as Record<string, unknown>;
    const rawOrders = unwrapPrestaOrders(json);
    return rawOrders.map((o) => normalizePrestaShopOrder(o));
  }
}

function unwrapPrestaOrders(json: Record<string, unknown>): Array<Record<string, unknown>> {
  const orders = json.orders;
  if (!orders || typeof orders !== "object") return [];
  if (Array.isArray(orders)) {
    return orders as Array<Record<string, unknown>>;
  }
  const wrapped = orders as Record<string, unknown>;
  const list: Array<Record<string, unknown>> = [];
  for (const entry of Object.values(wrapped)) {
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      list.push(entry as Record<string, unknown>);
    }
  }
  return list;
}

function num(v: unknown): number {
  if (v == null || v === "") return 0;
  return Number(String(v).replace(",", ".")) || 0;
}

export function normalizePrestaShopOrder(o: Record<string, unknown>): Order {
  const currency = String(o.id_currency ?? o.currency ?? "EUR");
  const isoCurrency =
    currency.length === 3 ? currency : String(o.iso_code ?? "EUR").slice(0, 3);

  const totalPaid = num(o.total_paid_tax_incl ?? o.total_paid);
  const shipping = num(
    o.total_shipping_tax_incl ?? o.total_shipping ?? o.carrier_tax_rate,
  );
  const shippingCost = num(o.total_shipping_tax_excl ?? o.total_shipping);
  const refunded = num(o.total_refunded_tax_incl ?? o.total_refunded);
  const paymentFees = num(o.payment_fee ?? o.module_fee);
  const marketplaceFees = num(o.mp_fee ?? o.marketplace_fee);

  const state = String(o.current_state ?? o.valid ?? "");
  const status = mapPrestaStatus(state, refunded, totalPaid);

  const rows =
    (o.associations as { order_rows?: Array<Record<string, unknown>> } | undefined)
      ?.order_rows ?? [];

  const utmCampaign = stringField(o, "utm_campaign");

  return {
    id: String(o.id ?? o.id_order),
    storeId: "prestashop",
    orderNumber: String(o.reference ?? o.id ?? ""),
    createdAt: String(o.date_add ?? o.invoice_date ?? ""),
    currency: isoCurrency.length === 3 ? isoCurrency : "EUR",
    status,
    subtotal: num(o.total_products_wt ?? o.total_products) || totalPaid - shipping,
    shipping,
    shippingCost,
    paymentFees,
    marketplaceFees,
    tax: num(o.total_tax_paid ?? o.carrier_tax_rate),
    discount: Math.abs(num(o.total_discounts_tax_incl ?? o.total_discounts)),
    refundedAmount: refunded,
    total: totalPaid,
    utmSource: stringField(o, "utm_source"),
    utmMedium: stringField(o, "utm_medium"),
    utmCampaign,
    attributedCampaignId: utmCampaign,
    lines: rows.map((row) => ({
      productId: String(row.product_id ?? row.id ?? ""),
      sku: row.product_reference ? String(row.product_reference) : undefined,
      name: String(row.product_name ?? row.product_attribute_id ?? "Item"),
      quantity: num(row.product_quantity) || 1,
      unitPrice: num(row.unit_price_tax_incl ?? row.product_price),
      discount: Math.abs(num(row.reduction_amount)),
      tax: num(row.unit_price_tax_incl) - num(row.unit_price_tax_excl),
    })),
  };
}

function stringField(o: Record<string, unknown>, key: string): string | undefined {
  const v = o[key];
  return v != null && String(v) !== "" ? String(v) : undefined;
}

function mapPrestaStatus(
  state: string,
  refunded: number,
  total: number,
): Order["status"] {
  if (refunded > 0 && refunded >= total) return "refunded";
  if (refunded > 0) return "partially_refunded";
  const id = Number(state);
  if (id === 6 || state === "cancelled") return "cancelled";
  if (id === 2 || state === "payment_accepted") return "paid";
  if (id === 4 || id === 5 || state === "shipped" || state === "delivered") {
    return "fulfilled";
  }
  if (id === 1 || state === "pending") return "pending";
  return "unknown";
}