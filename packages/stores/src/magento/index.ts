import type { Order, StoreConnector } from "@roasforge/core";

/**
 * Magento 2 REST API (V1/orders).
 * Docs: https://developer.adobe.com/commerce/webapi/rest/
 *
 * Env:
 *   MAGENTO_BASE_URL       — shop origin, e.g. https://shop.example.com
 *   MAGENTO_ACCESS_TOKEN   — integration / admin Bearer token
 *   MAGENTO_STORE_CODE     — optional REST store code prefix (default: default)
 */
export class MagentoConnector implements StoreConnector {
  readonly id = "magento" as const;
  readonly displayName = "Magento";
  readonly tier = "1" as const;
  readonly docsUrl = "https://developer.adobe.com/commerce/webapi/rest/";

  constructor(
    private readonly opts: {
      baseUrl: string;
      accessToken: string;
      storeCode?: string;
    },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): MagentoConnector | null {
    if (!env.MAGENTO_BASE_URL || !env.MAGENTO_ACCESS_TOKEN) return null;
    return new MagentoConnector({
      baseUrl: env.MAGENTO_BASE_URL.replace(/\/$/, ""),
      accessToken: env.MAGENTO_ACCESS_TOKEN,
      storeCode: env.MAGENTO_STORE_CODE || "default",
    });
  }

  private restPath(segment: string): string {
    const code = this.opts.storeCode ?? "default";
    return `${this.opts.baseUrl}/rest/${code}/${segment}`;
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const base = this.restPath("V1/orders");
    const params = new URLSearchParams();
    params.set("searchCriteria[pageSize]", "100");
    params.set(
      "searchCriteria[filter_groups][0][filters][0][field]",
      "created_at",
    );
    params.set(
      "searchCriteria[filter_groups][0][filters][0][value]",
      `${range.start} 00:00:00`,
    );
    params.set(
      "searchCriteria[filter_groups][0][filters][0][condition_type]",
      "gteq",
    );
    params.set(
      "searchCriteria[filter_groups][1][filters][0][field]",
      "created_at",
    );
    params.set(
      "searchCriteria[filter_groups][1][filters][0][value]",
      `${range.end} 23:59:59`,
    );
    params.set(
      "searchCriteria[filter_groups][1][filters][0][condition_type]",
      "lteq",
    );

    const res = await fetch(`${base}?${params}`, {
      headers: {
        Authorization: `Bearer ${this.opts.accessToken}`,
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`Magento ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      items?: Array<Record<string, unknown>>;
    };
    return (json.items ?? []).map((o) => normalizeMagentoOrder(o));
  }
}

function num(v: unknown): number {
  return Number(v ?? 0) || 0;
}

function mapMagentoStatus(
  state: string,
  totalRefunded: number,
  grandTotal: number,
): Order["status"] {
  const s = state.toLowerCase();
  if (s === "canceled" || s === "cancelled") return "cancelled";
  if (s === "closed" && totalRefunded > 0 && totalRefunded >= grandTotal) {
    return "refunded";
  }
  if (totalRefunded > 0 && totalRefunded < grandTotal) return "partially_refunded";
  if (s === "complete" || s === "processing") return "fulfilled";
  if (s === "pending" || s === "pending_payment" || s === "new") return "pending";
  if (s === "holded") return "pending";
  if (totalRefunded > 0) return "refunded";
  return "unknown";
}

export function normalizeMagentoOrder(o: Record<string, unknown>): Order {
  const currency = String(o.order_currency_code ?? o.base_currency_code ?? "USD");
  const grandTotal = num(o.grand_total);
  const refunded = num(o.total_refunded);
  const shipping = num(o.shipping_amount);
  const shippingInclTax = num(o.shipping_incl_tax);
  const shippingCharged = shippingInclTax || shipping;
  const ext = o.extension_attributes as Record<string, unknown> | undefined;
  const paymentFees = num(ext?.payment_fee ?? ext?.payment_fee_amount);
  const marketplaceFees = num(ext?.marketplace_fee ?? ext?.mp_fee);

  const metaUtm = (ext?.utm_parameters ??
    ext?.roasforge_utm) as
    | { source?: string; medium?: string; campaign?: string; gclid?: string }
    | undefined;
  const items =
    (o.items as Array<Record<string, unknown>> | undefined) ?? [];

  return {
    id: String(o.entity_id ?? o.increment_id ?? o.id),
    storeId: "magento",
    orderNumber: String(o.increment_id ?? o.entity_id ?? ""),
    createdAt: String(o.created_at ?? ""),
    currency,
    status: mapMagentoStatus(
      String(o.state ?? o.status ?? ""),
      refunded,
      grandTotal,
    ),
    subtotal: num(o.subtotal) || grandTotal - shippingCharged,
    shipping: shippingCharged,
    shippingCost: shipping,
    paymentFees,
    marketplaceFees,
    tax: num(o.tax_amount),
    discount: Math.abs(num(o.discount_amount)),
    refundedAmount: refunded,
    total: grandTotal,
    utmSource: metaUtm?.source ?? stringOrUndef(o, "utm_source"),
    utmMedium: metaUtm?.medium ?? stringOrUndef(o, "utm_medium"),
    utmCampaign: metaUtm?.campaign ?? stringOrUndef(o, "utm_campaign"),
    gclid: metaUtm?.gclid ?? stringOrUndef(o, "gclid"),
    attributedCampaignId:
      metaUtm?.campaign ?? stringOrUndef(o, "utm_campaign"),
    lines: items.map((item) => ({
      productId: String(item.product_id ?? item.sku ?? item.item_id),
      sku: item.sku ? String(item.sku) : undefined,
      name: String(item.name ?? ""),
      quantity: num(item.qty_ordered) || 1,
      unitPrice: num(item.price),
      discount: Math.abs(num(item.discount_amount)),
      tax: num(item.tax_amount),
    })),
  };
}

function stringOrUndef(
  o: Record<string, unknown>,
  key: string,
): string | undefined {
  const v = o[key];
  return v != null && v !== "" ? String(v) : undefined;
}