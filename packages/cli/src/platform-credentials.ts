import type { PlatformId } from "@roasforge/core";

/** Env var names per platform (non-secret labels for doctor / connect). */
export const PLATFORM_ENV_KEYS: Partial<Record<PlatformId | string, string[]>> = {
  google_ads: [
    "GOOGLE_ADS_DEVELOPER_TOKEN",
    "GOOGLE_ADS_ACCESS_TOKEN",
    "GOOGLE_ADS_REFRESH_TOKEN",
    "GOOGLE_ADS_LOGIN_CUSTOMER_ID",
    "GOOGLE_ADS_CLIENT_ID",
    "GOOGLE_ADS_CLIENT_SECRET",
  ],
  meta_ads: [
    "META_ACCESS_TOKEN",
    "META_APP_ID",
    "META_APP_SECRET",
    "META_AD_ACCOUNT_ID",
  ],
  tiktok_ads: [
    "TIKTOK_ACCESS_TOKEN",
    "TIKTOK_APP_ID",
    "TIKTOK_APP_SECRET",
    "TIKTOK_ADVERTISER_ID",
  ],
  microsoft_ads: [
    "MICROSOFT_ADS_CLIENT_ID",
    "MICROSOFT_ADS_CLIENT_SECRET",
    "MICROSOFT_ADS_DEVELOPER_TOKEN",
    "MICROSOFT_ADS_REFRESH_TOKEN",
  ],
  linkedin_ads: ["LINKEDIN_ACCESS_TOKEN", "LINKEDIN_AD_ACCOUNT_ID"],
  pinterest_ads: ["PINTEREST_ACCESS_TOKEN", "PINTEREST_AD_ACCOUNT_ID"],
  snapchat_ads: ["SNAPCHAT_ACCESS_TOKEN", "SNAPCHAT_AD_ACCOUNT_ID"],
  x_ads: [
    "X_ADS_API_KEY",
    "X_ADS_API_SECRET",
    "X_ADS_ACCESS_TOKEN",
    "X_ADS_ACCESS_TOKEN_SECRET",
    "X_ADS_ACCOUNT_ID",
  ],
  reddit_ads: ["REDDIT_ACCESS_TOKEN", "REDDIT_AD_ACCOUNT_ID"],
  amazon_ads: [
    "AMAZON_ADS_CLIENT_ID",
    "AMAZON_ADS_CLIENT_SECRET",
    "AMAZON_ADS_REFRESH_TOKEN",
    "AMAZON_ADS_PROFILE_ID",
  ],
  apple_search_ads: [
    "APPLE_SEARCH_ADS_CLIENT_ID",
    "APPLE_SEARCH_ADS_TEAM_ID",
    "APPLE_SEARCH_ADS_KEY_ID",
    "APPLE_SEARCH_ADS_PRIVATE_KEY_PATH",
  ],
  youtube_ads: [
    "GOOGLE_ADS_DEVELOPER_TOKEN",
    "GOOGLE_ADS_ACCESS_TOKEN",
    "GOOGLE_ADS_REFRESH_TOKEN",
  ],
  csv: [],
  taboola: ["TABOOLA_CLIENT_ID", "TABOOLA_CLIENT_SECRET", "TABOOLA_ACCESS_TOKEN"],
  outbrain: ["OUTBRAIN_ACCESS_TOKEN"],
  criteo: ["CRITEO_CLIENT_ID", "CRITEO_CLIENT_SECRET"],
  yandex_direct: ["YANDEX_DIRECT_TOKEN"],
  baidu: ["BAIDU_ACCESS_TOKEN"],
  naver: ["NAVER_API_KEY", "NAVER_SECRET_KEY"],
  spotify_ads: ["SPOTIFY_ADS_ACCESS_TOKEN"],
  allegro_ads: ["ALLEGRO_ACCESS_TOKEN"],
  mercado_libre_ads: ["MERCADOLIBRE_ACCESS_TOKEN"],
  etsy_ads: ["ETSY_ACCESS_TOKEN", "ETSY_API_KEY"],
  ebay_promoted: ["EBAY_ACCESS_TOKEN"],
  the_trade_desk: ["TTD_ACCESS_TOKEN", "TTD_PARTNER_ID"],
  adroll: ["ADROLL_ACCESS_TOKEN"],
  google_merchant: ["GOOGLE_MERCHANT_ACCESS_TOKEN", "GOOGLE_MERCHANT_ID"],
  quora_ads: ["QUORA_ADS_ACCESS_TOKEN"],
  shopee_ads: ["SHOPEE_PARTNER_ID", "SHOPEE_ACCESS_TOKEN"],
  lazada_ads: ["LAZADA_APP_KEY", "LAZADA_ACCESS_TOKEN"],
  pinterest_shopping: ["PINTEREST_ACCESS_TOKEN"],
  ceneo: [],
  wp_ads: [],
};

export const STORE_ENV_KEYS: Record<string, string[]> = {
  woocommerce: [
    "WOOCOMMERCE_URL",
    "WOOCOMMERCE_CONSUMER_KEY",
    "WOOCOMMERCE_CONSUMER_SECRET",
  ],
  shopify: ["SHOPIFY_SHOP", "SHOPIFY_ACCESS_TOKEN"],
  shoper: ["SHOPER_SHOP_URL", "SHOPER_ACCESS_TOKEN"],
  magento: ["MAGENTO_BASE_URL", "MAGENTO_ACCESS_TOKEN"],
  prestashop: ["PRESTASHOP_URL", "PRESTASHOP_API_KEY"],
  bigcommerce: ["BIGCOMMERCE_STORE_HASH", "BIGCOMMERCE_ACCESS_TOKEN"],
  idosell: ["IDOSELL_BASE_URL", "IDOSELL_API_KEY"],
  allegro_orders: ["ALLEGRO_ACCESS_TOKEN"],
};

/** Minimum env/vault signals that a platform is intentionally configured. */
export const PLATFORM_REQUIRED_SIGNALS: Partial<Record<string, string[]>> = {
  google_ads: ["GOOGLE_ADS_DEVELOPER_TOKEN"],
  meta_ads: ["META_ACCESS_TOKEN"],
  tiktok_ads: ["TIKTOK_ACCESS_TOKEN"],
  microsoft_ads: ["MICROSOFT_ADS_REFRESH_TOKEN", "MICROSOFT_ADS_CLIENT_ID"],
  linkedin_ads: ["LINKEDIN_ACCESS_TOKEN"],
  pinterest_ads: ["PINTEREST_ACCESS_TOKEN"],
  snapchat_ads: ["SNAPCHAT_ACCESS_TOKEN"],
  x_ads: ["X_ADS_ACCESS_TOKEN"],
  reddit_ads: ["REDDIT_ACCESS_TOKEN"],
  amazon_ads: ["AMAZON_ADS_REFRESH_TOKEN", "AMAZON_ADS_CLIENT_ID"],
  apple_search_ads: ["APPLE_SEARCH_ADS_CLIENT_ID"],
  csv: [],
};

export function envKeysPresent(keys: string[], env: NodeJS.ProcessEnv): string[] {
  return keys.filter((k) => Boolean(env[k]?.trim()));
}

export function envKeysMissing(keys: string[], env: NodeJS.ProcessEnv): string[] {
  return keys.filter((k) => !env[k]?.trim());
}