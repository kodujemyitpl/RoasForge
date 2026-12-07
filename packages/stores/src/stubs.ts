import type { Order, StoreConnector, StoreId } from "@roasforge/core";

class StubStore implements StoreConnector {
  readonly tier = "stub" as const;
  constructor(
    readonly id: StoreId,
    readonly displayName: string,
    readonly docsUrl?: string,
  ) {}

  async fetchOrders(): Promise<Order[]> {
    return [];
  }
}

export const MagentoConnector = class extends StubStore {
  constructor() {
    super("magento", "Magento", "https://developer.adobe.com/commerce/webapi/rest/");
  }
};

export const PrestaShopConnector = class extends StubStore {
  constructor() {
    super("prestashop", "PrestaShop", "https://devdocs.prestashop-project.org/");
  }
};

export const BigCommerceConnector = class extends StubStore {
  constructor() {
    super("bigcommerce", "BigCommerce", "https://developer.bigcommerce.com/docs/rest-management");
  }
};

export const IdoSellConnector = class extends StubStore {
  constructor() {
    super("idosell", "IdoSell", "https://www.idosell.com/");
  }
};

export const AllegroOrdersConnector = class extends StubStore {
  constructor() {
    super("allegro_orders", "Allegro Orders", "https://developer.allegro.pl/");
  }
};
