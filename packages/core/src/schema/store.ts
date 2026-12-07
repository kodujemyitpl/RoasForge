import { z } from "zod";

export const StoreId = z.enum([
  "woocommerce",
  "shopify",
  "shoper",
  "magento",
  "prestashop",
  "bigcommerce",
  "idosell",
  "allegro_orders",
  "csv",
]);
export type StoreId = z.infer<typeof StoreId>;

export const OrderLine = z.object({
  productId: z.string(),
  sku: z.string().optional(),
  name: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number(),
  unitCogs: z.number().optional(),
  discount: z.number().default(0),
  tax: z.number().default(0),
});
export type OrderLine = z.infer<typeof OrderLine>;

export const Order = z.object({
  id: z.string(),
  storeId: StoreId,
  orderNumber: z.string().optional(),
  createdAt: z.string(),
  currency: z.string().length(3),
  status: z.enum([
    "pending",
    "paid",
    "fulfilled",
    "refunded",
    "partially_refunded",
    "cancelled",
    "unknown",
  ]),
  subtotal: z.number(),
  shipping: z.number().default(0),
  shippingCost: z.number().default(0),
  paymentFees: z.number().default(0),
  marketplaceFees: z.number().default(0),
  tax: z.number().default(0),
  discount: z.number().default(0),
  refundedAmount: z.number().default(0),
  total: z.number(),
  cogs: z.number().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  gclid: z.string().optional(),
  fbclid: z.string().optional(),
  ttclid: z.string().optional(),
  attributedPlatform: z.string().optional(),
  attributedCampaignId: z.string().optional(),
  lines: z.array(OrderLine).default([]),
});
export type Order = z.infer<typeof Order>;

export const ProductCost = z.object({
  productId: z.string(),
  sku: z.string().optional(),
  name: z.string().optional(),
  cogs: z.number().nonnegative(),
  currency: z.string().length(3).default("USD"),
});
export type ProductCost = z.infer<typeof ProductCost>;

export interface StoreConnector {
  readonly id: StoreId;
  readonly displayName: string;
  readonly tier: "1" | "2" | "stub" | "csv";
  readonly docsUrl?: string;

  fetchOrders(range: { start: string; end: string }): Promise<Order[]>;
  fetchProductCosts?(): Promise<ProductCost[]>;
}
