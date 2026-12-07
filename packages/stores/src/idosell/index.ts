import type { Order, StoreConnector } from "@roasforge/core";

/**
 * IdoSell (IAI Shop) Admin API — orders list.
 * Docs: https://www.iai-shop.com/developers/
 *
 * Env:
 *   IDOSELL_BASE_URL — shop admin origin, e.g. https://client123.idosell.com
 *   IDOSELL_API_KEY  — API key (Bearer token)
 */
export class IdoSellConnector implements StoreConnector {
  readonly id = "idosell" as const;
  readonly displayName = "IdoSell";
  readonly tier = "1" as const;
  readonly docsUrl = "https://www.idosell.com/";

  constructor(
    private readonly opts: { baseUrl: string; apiKey: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): IdoSellConnector | null {
    if (!env.IDOSELL_BASE_URL || !env.IDOSELL_API_KEY) return null;
    return new IdoSellConnector({
      baseUrl: env.IDOSELL_BASE_URL.replace(/\/$/, ""),
      apiKey: env.IDOSELL_API_KEY,
    });
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const url = new URL(`${this.opts.baseUrl}/api/admin/v3/orders`);
    url.searchParams.set("createdFrom", range.start);
    url.searchParams.set("createdTo", range.end);
    url.searchParams.set("limit", "100");

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.opts.apiKey}`,
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`IdoSell ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
      orders?: Array<Record<string, unknown>>;
    };
    const list = json.data ?? json.orders ?? [];
    return list.map((o) => normalizeIdoSellOrder(o));
  }
}

function num(v: unknown): number {
  return Number(v ?? 0) || 0;
}

export function normalizeIdoSellOrder(o: Record<string, unknown>): Order {
  const currency = String(
    (o.currency as { code?: string } | undefined)?.code ??
      o.orderCurrency ??
      o.currency ??
      "PLN",
  ).slice(0, 3);

  const totals = o.totals as Record<string, unknown> | undefined;
  const subtotal = num(totals?.productsGross ?? o.productsValueGross ?? o.sum);
  const shipping = num(totals?.deliveryGross ?? o.deliveryCost ?? o.shippingGross);
  const shippingCost = num(totals?.deliveryNet ?? o.deliveryCostNet ?? shipping);
  const total = num(totals?.orderGross ?? o.orderValueGross ?? o.sum);
  const refunded = num(totals?.refundGross ?? o.refundValue ?? o.refundedAmount);
  const paymentFees = num(totals?.paymentFee ?? o.paymentCost ?? o.paymentFee);
  const marketplaceFees = num(totals?.marketplaceFee ?? o.marketplaceFee);

  const tracking = o.tracking as Record<string, unknown> | undefined;
  const statusRaw = String(o.status ?? o.orderStatus ?? "");
  const status = mapIdoSellStatus(statusRaw, refunded, total);

  const lines =
    (o.items as Array<Record<string, unknown>> | undefined) ??
    (o.products as Array<Record<string, unknown>> | undefined) ??
    [];

  const campaign =
    stringOrUndef(tracking, "campaignId") ??
    stringOrUndef(tracking, "campaign") ??
    stringOrUndef(o, "utmCampaign");

  return {
    id: String(o.id ?? o.orderId ?? o.serialNumber),
    storeId: "idosell",
    orderNumber: String(o.serialNumber ?? o.number ?? o.id ?? ""),
    createdAt: String(o.createdAt ?? o.orderDate ?? o.date ?? ""),
    currency,
    status,
    subtotal,
    shipping,
    shippingCost,
    paymentFees,
    marketplaceFees,
    tax: num(totals?.tax ?? o.taxValue),
    discount: num(totals?.discount ?? o.discountValue),
    refundedAmount: refunded,
    total,
    utmSource: stringOrUndef(tracking, "utmSource") ?? stringOrUndef(o, "utmSource"),
    utmMedium: stringOrUndef(tracking, "utmMedium") ?? stringOrUndef(o, "utmMedium"),
    utmCampaign: campaign,
    gclid: stringOrUndef(tracking, "gclid"),
    attributedCampaignId: campaign,
    lines: lines.map((item) => ({
      productId: String(item.productId ?? item.id ?? item.code),
      sku: item.code ? String(item.code) : item.sku ? String(item.sku) : undefined,
      name: String(item.name ?? item.productName ?? ""),
      quantity: num(item.quantity) || 1,
      unitPrice: num(item.priceGross ?? item.unitPriceGross ?? item.price),
      discount: num(item.discount),
      tax: num(item.tax),
    })),
  };
}

function stringOrUndef(
  o: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  if (!o) return undefined;
  const v = o[key];
  return v != null && String(v) !== "" ? String(v) : undefined;
}

function mapIdoSellStatus(
  raw: string,
  refunded: number,
  total: number,
): Order["status"] {
  const s = raw.toLowerCase();
  if (refunded > 0 && refunded >= total) return "refunded";
  if (refunded > 0) return "partially_refunded";
  if (s.includes("cancel") || s === "anulowane") return "cancelled";
  if (s.includes("finished") || s.includes("completed") || s === "zrealizowane") {
    return "fulfilled";
  }
  if (s.includes("paid") || s.includes("payment")) return "paid";
  if (s.includes("new") || s.includes("pending")) return "pending";
  return "unknown";
}