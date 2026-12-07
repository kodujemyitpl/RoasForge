import type { StoreConnector, StoreId } from "@roasforge/core";
import { WooCommerceConnector } from "./woocommerce/index.js";
import { ShopifyConnector } from "./shopify/index.js";
import { ShoperConnector } from "./shoper/index.js";
import { CsvStoreConnector } from "./csv/index.js";
import { MagentoConnector } from "./magento/index.js";
import { PrestaShopConnector } from "./prestashop/index.js";
import { BigCommerceConnector } from "./bigcommerce/index.js";
import { IdoSellConnector } from "./idosell/index.js";
import { AllegroOrdersConnector } from "./allegro-orders/index.js";

export interface StoreMeta {
  id: StoreId;
  displayName: string;
  tier: "1" | "2" | "stub" | "csv";
}

export const STORE_META: StoreMeta[] = [
  { id: "woocommerce", displayName: "WooCommerce", tier: "1" },
  { id: "shopify", displayName: "Shopify", tier: "1" },
  { id: "shoper", displayName: "Shoper", tier: "1" },
  { id: "magento", displayName: "Magento", tier: "1" },
  { id: "prestashop", displayName: "PrestaShop", tier: "1" },
  { id: "bigcommerce", displayName: "BigCommerce", tier: "1" },
  { id: "idosell", displayName: "IdoSell", tier: "1" },
  { id: "allegro_orders", displayName: "Allegro Orders", tier: "1" },
  { id: "csv", displayName: "CSV orders / COGS", tier: "csv" },
];

export function createStore(
  id: StoreId,
  env: NodeJS.ProcessEnv = process.env,
): StoreConnector | null {
  switch (id) {
    case "woocommerce":
      return WooCommerceConnector.fromEnv(env);
    case "shopify":
      return ShopifyConnector.fromEnv(env);
    case "shoper":
      return ShoperConnector.fromEnv(env);
    case "magento":
      return MagentoConnector.fromEnv(env);
    case "prestashop":
      return PrestaShopConnector.fromEnv(env);
    case "bigcommerce":
      return BigCommerceConnector.fromEnv(env);
    case "idosell":
      return IdoSellConnector.fromEnv(env);
    case "allegro_orders":
      return AllegroOrdersConnector.fromEnv(env);
    case "csv":
      return new CsvStoreConnector();
    default:
      return null;
  }
}