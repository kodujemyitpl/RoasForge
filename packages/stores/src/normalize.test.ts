import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Order } from "@roasforge/core";
import { normalizeMagentoOrder } from "./magento/index.js";
import { normalizePrestaShopOrder } from "./prestashop/index.js";
import { normalizeBigCommerceOrder } from "./bigcommerce/index.js";
import { normalizeIdoSellOrder } from "./idosell/index.js";
import { normalizeAllegroOrder } from "./allegro-orders/index.js";
import { STORE_META } from "./registry.js";

const here = dirname(fileURLToPath(import.meta.url));
const loadFixture = (store: string) =>
  JSON.parse(
    readFileSync(join(here, store, "fixtures", "order.json"), "utf8"),
  ) as Record<string, unknown>;

const assertOrder = (order: ReturnType<typeof normalizeMagentoOrder>) => {
  expect(() => Order.parse(order)).not.toThrow();
};

describe("store order normalization fixtures", () => {
  it("normalizes Magento 2 orders with refunds and fees", () => {
    const order = normalizeMagentoOrder(loadFixture("magento"));
    assertOrder(order);
    expect(order.storeId).toBe("magento");
    expect(order.currency).toBe("EUR");
    expect(order.refundedAmount).toBeCloseTo(45.5);
    expect(order.paymentFees).toBeCloseTo(2.15);
    expect(order.shipping).toBeCloseTo(12.29);
    expect(order.shippingCost).toBeCloseTo(9.99);
    expect(order.attributedCampaignId).toBe("winter_sale_eu");
    expect(order.status).toBe("partially_refunded");
    expect(order.lines).toHaveLength(1);
  });

  it("normalizes PrestaShop webservice orders", () => {
    const order = normalizePrestaShopOrder(loadFixture("prestashop"));
    assertOrder(order);
    expect(order.storeId).toBe("prestashop");
    expect(order.currency).toBe("EUR");
    expect(order.shipping).toBeCloseTo(9.99);
    expect(order.paymentFees).toBeCloseTo(1.25);
    expect(order.attributedCampaignId).toBe("prestashop_brand");
    expect(order.lines[0]?.sku).toBe("SKU-PL-12");
  });

  it("normalizes BigCommerce v3 orders", () => {
    const order = normalizeBigCommerceOrder(loadFixture("bigcommerce"));
    assertOrder(order);
    expect(order.storeId).toBe("bigcommerce");
    expect(order.refundedAmount).toBeCloseTo(29.99);
    expect(order.paymentFees).toBeCloseTo(3.15);
    expect(order.attributedCampaignId).toBe("bc_retarget_q3");
    expect(order.status).toBe("partially_refunded");
  });

  it("normalizes IdoSell admin orders", () => {
    const order = normalizeIdoSellOrder(loadFixture("idosell"));
    assertOrder(order);
    expect(order.storeId).toBe("idosell");
    expect(order.currency).toBe("PLN");
    expect(order.paymentFees).toBeCloseTo(4.75);
    expect(order.attributedCampaignId).toBe("idosell-pl-brand");
    expect(order.status).toBe("fulfilled");
  });

  it("normalizes Allegro checkout forms", () => {
    const order = normalizeAllegroOrder(loadFixture("allegro-orders"));
    assertOrder(order);
    expect(order.storeId).toBe("allegro_orders");
    expect(order.currency).toBe("PLN");
    expect(order.marketplaceFees).toBeCloseTo(18.75);
    expect(order.paymentFees).toBeCloseTo(2.49);
    expect(order.shipping).toBeCloseTo(14.99);
    expect(order.attributedCampaignId).toBe("allegro-promo-summer");
    expect(order.lines[0]?.name).toContain("Earbuds");
  });

  it("marks all live store connectors as tier 1 in registry", () => {
    const live = STORE_META.filter((s) => s.id !== "csv");
    for (const meta of live) {
      expect(meta.tier).toBe("1");
    }
  });
});