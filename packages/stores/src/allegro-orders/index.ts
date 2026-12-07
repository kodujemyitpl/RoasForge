import type { Order, StoreConnector } from "@roasforge/core";

/**
 * Allegro REST API — checkout forms (orders).
 * Docs: https://developer.allegro.pl/documentation/
 *
 * Env:
 *   ALLEGRO_ACCESS_TOKEN — OAuth Bearer token with order read scope
 *   ALLEGRO_API_URL        — optional API host (default: https://api.allegro.pl)
 */
export class AllegroOrdersConnector implements StoreConnector {
  readonly id = "allegro_orders" as const;
  readonly displayName = "Allegro Orders";
  readonly tier = "1" as const;
  readonly docsUrl = "https://developer.allegro.pl/";

  constructor(
    private readonly opts: { accessToken: string; apiUrl: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): AllegroOrdersConnector | null {
    if (!env.ALLEGRO_ACCESS_TOKEN) return null;
    return new AllegroOrdersConnector({
      accessToken: env.ALLEGRO_ACCESS_TOKEN,
      apiUrl: (env.ALLEGRO_API_URL ?? "https://api.allegro.pl").replace(/\/$/, ""),
    });
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const params = new URLSearchParams();
    params.set("lineItems.boughtAt.gte", `${range.start}T00:00:00.000Z`);
    params.set("lineItems.boughtAt.lte", `${range.end}T23:59:59.999Z`);
    params.set("limit", "100");

    const res = await fetch(
      `${this.opts.apiUrl}/order/checkout-forms?${params}`,
      {
        headers: {
          Authorization: `Bearer ${this.opts.accessToken}`,
          Accept: "application/vnd.allegro.public.v1+json",
        },
      },
    );
    if (!res.ok) throw new Error(`Allegro ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      checkoutForms?: Array<Record<string, unknown>>;
    };
    return (json.checkoutForms ?? []).map((o) => normalizeAllegroOrder(o));
  }
}

function moneyAmount(m: unknown): number {
  if (m == null) return 0;
  if (typeof m === "number") return m;
  if (typeof m === "object" && m !== null && "amount" in m) {
    return Number((m as { amount?: string }).amount ?? 0) || 0;
  }
  return Number(m) || 0;
}

function moneyCurrency(m: unknown, fallback = "PLN"): string {
  if (typeof m === "object" && m !== null && "currency" in m) {
    return String((m as { currency?: string }).currency ?? fallback).slice(0, 3);
  }
  return fallback;
}

export function normalizeAllegroOrder(o: Record<string, unknown>): Order {
  const summary = o.summary as Record<string, unknown> | undefined;
  const totalToPay = summary?.totalToPay;
  const currency = moneyCurrency(totalToPay, "PLN");
  const total = moneyAmount(totalToPay);

  const delivery = o.delivery as Record<string, unknown> | undefined;
  const deliveryCost = delivery?.cost;
  const shipping = moneyAmount(deliveryCost);

  const payment = o.payment as Record<string, unknown> | undefined;
  const paidAmount = payment?.paidAmount as { fees?: unknown; fee?: unknown } | undefined;
  const paymentFees = moneyAmount(paidAmount?.fees ?? payment?.fee);

  const marketplace = o.marketplace as Record<string, unknown> | undefined;
  const marketplaceFees =
    moneyAmount(marketplace?.fee) ||
    sumFees(
      (o.surcharges as Array<{ type?: string; value?: unknown }> | undefined) ?? [],
    );

  const refunds =
    (o.refunds as Array<{ value?: { amount?: string } }> | undefined) ?? [];
  const refundedAmount = refunds.reduce(
    (s, r) => s + moneyAmount(r.value),
    0,
  );

  const lineItems =
    (o.lineItems as Array<Record<string, unknown>> | undefined) ?? [];
  const subtotalFromLines = lineItems.reduce(
    (s, li) => s + moneyAmount((li.price as { amount?: string }) ?? li.price),
    0,
  );

  const fulfillment = o.fulfillment as { status?: string } | undefined;
  const status = mapAllegroStatus(
    String(o.status ?? fulfillment?.status ?? ""),
    refundedAmount,
    total,
  );

  const marketing = o.marketingConsent as Record<string, unknown> | undefined;
  const campaignId =
    stringField(o, "buyerCampaignId") ??
    stringField(marketing, "campaignId") ??
    stringField(o, "campaignId");

  return {
    id: String(o.id ?? o.checkoutFormId ?? ""),
    storeId: "allegro_orders",
    orderNumber: String(o.id ?? ""),
    createdAt: String(
      (lineItems[0]?.boughtAt as string | undefined) ??
        o.updatedAt ??
        o.createdAt ??
        "",
    ),
    currency,
    status,
    subtotal: subtotalFromLines || total - shipping,
    shipping,
    shippingCost: shipping,
    paymentFees,
    marketplaceFees,
    tax: 0,
    discount: 0,
    refundedAmount,
    total,
    attributedPlatform: "allegro",
    attributedCampaignId: campaignId,
    lines: lineItems.map((li) => {
      const offer = li.offer as Record<string, unknown> | undefined;
      const external = offer?.external as { id?: string } | undefined;
      const price = li.price ?? offer?.price;
      return {
        productId: String(offer?.id ?? li.id ?? ""),
        sku: external?.id ? String(external.id) : undefined,
        name: String(offer?.name ?? li.offerName ?? "Allegro item"),
        quantity: Number(li.quantity ?? 1),
        unitPrice: moneyAmount(price),
        discount: 0,
        tax: 0,
      };
    }),
  };
}

function stringField(
  o: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  if (!o) return undefined;
  const v = o[key];
  return v != null && String(v) !== "" ? String(v) : undefined;
}

function sumFees(
  surcharges: Array<{ type?: string; value?: unknown }>,
): number {
  return surcharges
    .filter((s) => String(s.type ?? "").toLowerCase().includes("fee"))
    .reduce((sum, s) => sum + moneyAmount(s.value), 0);
}

function mapAllegroStatus(
  raw: string,
  refunded: number,
  total: number,
): Order["status"] {
  if (refunded > 0 && refunded >= total) return "refunded";
  if (refunded > 0) return "partially_refunded";
  const s = raw.toUpperCase();
  if (s === "CANCELLED") return "cancelled";
  if (s === "READY_FOR_PROCESSING" || s === "SENT" || s === "FULFILLED") {
    return "fulfilled";
  }
  if (s === "BOUGHT" || s === "FILLED_IN") return "paid";
  return "unknown";
}