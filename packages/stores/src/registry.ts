import type { StoreConnector, StoreId } from "@roasforge/core";
import { WooCommerceConnector } from "./woocommerce/index.js";
import { ShopifyConnector } from "./shopify/index.js";
import { ShoperConnector } from "./shoper/index.js";
import { CsvStoreConnector } from "./csv/index.js";
import {
  AllegroOrdersConnector,
  BigCommerceConnector,
  IdoSellConnector,
  MagentoConnector,
  PrestaShopConnector,
} from "./stubs.js";

export interface StoreMeta {
  id: StoreId;
  displayName: string;
  tier: "1" | "2" | "stub" | "csv";
}

export const STORE_META: StoreMeta[] = [
  { id: "woocommerce", displayName: "WooCommerce", tier: "1" },
  { id: "shopify", displayName: "Shopify", tier: "1" },
  { id: "shoper", displayName: "Shoper", tier: "1" },
  { id: "magento", displayName: "Magento", tier: "stub" },
  { id: "prestashop", displayName: "PrestaShop", tier: "stub" },
  { id: "bigcommerce", displayName: "BigCommerce", tier: "stub" },
  { id: "idosell", displayName: "IdoSell", tier: "stub" },
  { id: "allegro_orders", displayName: "Allegro Orders", tier: "stub" },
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
      return new MagentoConnector();
    case "prestashop":
      return new PrestaShopConnector();
    case "bigcommerce":
      return new BigCommerceConnector();
    case "idosell":
      return new IdoSellConnector();
    case "allegro_orders":
      return new AllegroOrdersConnector();
    case "csv":
      return new CsvStoreConnector();
    default:
      return null;
  }
}
