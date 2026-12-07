import type { Order, StoreConnector } from "@roasforge/core";

/**
 * Shopify Admin GraphQL connector.
 * Docs: https://shopify.dev/docs/api/admin-graphql
 */
export class ShopifyConnector implements StoreConnector {
  readonly id = "shopify" as const;
  readonly displayName = "Shopify";
  readonly tier = "1" as const;
  readonly docsUrl = "https://shopify.dev/docs/api/admin-graphql";

  constructor(
    private readonly opts: { shop: string; accessToken: string; apiVersion?: string },
  ) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): ShopifyConnector | null {
    if (!env.SHOPIFY_SHOP || !env.SHOPIFY_ACCESS_TOKEN) return null;
    return new ShopifyConnector({
      shop: env.SHOPIFY_SHOP.replace(/\.myshopify\.com$/, ""),
      accessToken: env.SHOPIFY_ACCESS_TOKEN,
    });
  }

  async fetchOrders(range: { start: string; end: string }): Promise<Order[]> {
    const version = this.opts.apiVersion ?? "2024-10";
    const query = `
      query ($q: String!) {
        orders(first: 100, query: $q) {
          edges {
            node {
              id
              name
              createdAt
              displayFinancialStatus
              totalPriceSet { shopMoney { amount currencyCode } }
              subtotalPriceSet { shopMoney { amount } }
              totalShippingPriceSet { shopMoney { amount } }
              totalTaxSet { shopMoney { amount } }
              totalDiscountsSet { shopMoney { amount } }
              totalRefundedSet { shopMoney { amount } }
              transactions(first: 5) {
                fees { amount { amount currencyCode } }
              }
              customerJourneySummary {
                firstVisit { utmParameters { source medium campaign } }
              }
              lineItems(first: 50) {
                edges {
                  node {
                    sku
                    title
                    quantity
                    originalUnitPriceSet { shopMoney { amount } }
                    product { id }
                  }
                }
              }
            }
          }
        }
      }`;
    const q = `created_at:>='${range.start}' created_at:<='${range.end}'`;
    const res = await fetch(
      `https://${this.opts.shop}.myshopify.com/admin/api/${version}/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": this.opts.accessToken,
        },
        body: JSON.stringify({ query, variables: { q } }),
      },
    );
    if (!res.ok) throw new Error(`Shopify ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
      data?: { orders?: { edges: Array<{ node: Record<string, unknown> }> } };
      errors?: unknown;
    };
    if (json.errors) throw new Error(`Shopify GraphQL: ${JSON.stringify(json.errors)}`);
    return (json.data?.orders?.edges ?? []).map((e) => normalizeShopifyOrder(e.node));
  }
}

function sumTransactionFees(transactions: unknown): number {
  const edges = (
    transactions as
      | { edges?: Array<{ node?: { fees?: Array<{ amount?: { amount?: string } }> } }> }
      | undefined
  )?.edges;
  if (!edges?.length) return 0;
  return edges.reduce((sum, edge) => {
    const fees = edge.node?.fees ?? [];
    return (
      sum +
      fees.reduce((s, f) => s + Number(f.amount?.amount ?? 0), 0)
    );
  }, 0);
}

export function normalizeShopifyOrder(node: Record<string, unknown>): Order {
  const money = (path: unknown) =>
    Number(
      (path as { shopMoney?: { amount?: string; currencyCode?: string } } | undefined)
        ?.shopMoney?.amount ?? 0,
    );
  const currency =
    (
      node.totalPriceSet as
        | { shopMoney?: { currencyCode?: string } }
        | undefined
    )?.shopMoney?.currencyCode ?? "USD";
  const journey = node.customerJourneySummary as
    | {
        firstVisit?: {
          utmParameters?: { source?: string; medium?: string; campaign?: string };
        };
      }
    | undefined;
  const utm = journey?.firstVisit?.utmParameters;
  const financial = String(node.displayFinancialStatus ?? "UNKNOWN");
  const status =
    financial === "PAID" || financial === "PARTIALLY_REFUNDED"
      ? financial === "PARTIALLY_REFUNDED"
        ? "partially_refunded"
        : "paid"
      : financial === "REFUNDED"
        ? "refunded"
        : financial === "PENDING"
          ? "pending"
          : "unknown";
  const lines =
    (
      node.lineItems as
        | { edges: Array<{ node: Record<string, unknown> }> }
        | undefined
    )?.edges ?? [];
  return {
    id: String(node.id),
    storeId: "shopify",
    orderNumber: String(node.name ?? ""),
    createdAt: String(node.createdAt ?? ""),
    currency,
    status,
    subtotal: money(node.subtotalPriceSet),
    shipping: money(node.totalShippingPriceSet),
    shippingCost: money(node.totalShippingPriceSet),
    paymentFees: sumTransactionFees(node.transactions),
    marketplaceFees: 0,
    tax: money(node.totalTaxSet),
    discount: Math.abs(money(node.totalDiscountsSet)),
    refundedAmount: money(node.totalRefundedSet),
    total: money(node.totalPriceSet),
    utmSource: utm?.source,
    utmMedium: utm?.medium,
    utmCampaign: utm?.campaign,
    attributedCampaignId: utm?.campaign,
    lines: lines.map((l) => {
      const n = l.node;
      const product = n.product as { id?: string } | undefined;
      return {
        productId: String(product?.id ?? n.sku ?? ""),
        sku: n.sku ? String(n.sku) : undefined,
        name: String(n.title ?? ""),
        quantity: Number(n.quantity ?? 1),
        unitPrice: money(n.originalUnitPriceSet),
        discount: 0,
        tax: 0,
      };
    }),
  };
}
