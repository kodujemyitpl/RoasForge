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
};

export const STORE_ENV_KEYS: Record<string, string[]> = {
  woocommerce: [
    "WOOCOMMERCE_URL",
    "WOOCOMMERCE_CONSUMER_KEY",
    "WOOCOMMERCE_CONSUMER_SECRET",
  ],
  shopify: ["SHOPIFY_SHOP", "SHOPIFY_ACCESS_TOKEN"],
  shoper: ["SHOPER_SHOP_URL", "SHOPER_ACCESS_TOKEN"],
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