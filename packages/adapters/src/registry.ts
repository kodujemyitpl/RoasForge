import type { AdPlatformAdapter, AdapterMeta, PlatformId } from "@roasforge/core";
import { GoogleAdsAdapter } from "./google-ads/index.js";
import { MetaAdsAdapter } from "./meta-ads/index.js";
import { TikTokAdsAdapter } from "./tiktok-ads/index.js";
import { MicrosoftAdsAdapter } from "./microsoft-ads/index.js";
import { LinkedinAdsAdapter } from "./linkedin-ads/index.js";
import { PinterestAdsAdapter } from "./pinterest-ads/index.js";
import { SnapchatAdsAdapter } from "./snapchat-ads/index.js";
import { XAdsAdapter } from "./x-ads/index.js";
import { RedditAdsAdapter } from "./reddit-ads/index.js";
import { AmazonAdsAdapter } from "./amazon-ads/index.js";
import { AppleSearchAdsAdapter } from "./apple-search-ads/index.js";
import { YoutubeAdsAdapter } from "./youtube-ads/index.js";
import { QuoraAdsAdapter } from "./quora-ads/index.js";
import { TaboolaAdapter } from "./taboola/index.js";
import { OutbrainAdapter } from "./outbrain/index.js";
import { CriteoAdapter } from "./criteo/index.js";
import { YandexDirectAdapter } from "./yandex-direct/index.js";
import { BaiduAdapter } from "./baidu/index.js";
import { NaverAdapter } from "./naver/index.js";
import { SpotifyAdsAdapter } from "./spotify-ads/index.js";
import { AllegroAdsAdapter } from "./allegro-ads/index.js";
import { CeneoAdapter } from "./ceneo/index.js";
import { WpAdsAdapter } from "./wp-ads/index.js";
import { MercadoLibreAdsAdapter } from "./mercado-libre-ads/index.js";
import { EtsyAdsAdapter } from "./etsy-ads/index.js";
import { EbayPromotedAdapter } from "./ebay-promoted/index.js";
import { ShopeeAdsAdapter } from "./shopee-ads/index.js";
import { LazadaAdsAdapter } from "./lazada-ads/index.js";
import { TheTradeDeskAdapter } from "./the-trade-desk/index.js";
import { AdrollAdapter } from "./adroll/index.js";
import { GoogleMerchantAdapter } from "./google-merchant/index.js";
import { PinterestShoppingAdapter } from "./pinterest-shopping/index.js";
import { CsvAdsAdapter } from "./csv/index.js";
import { ImportOnlyAdapter } from "./base.js";

function meta(
  partial: Omit<AdapterMeta, "verifiedAgainstDocsAndFixtures" | "liveAccountVerified"> & {
    verifiedAgainstDocsAndFixtures?: boolean;
    liveAccountVerified?: boolean;
  },
): AdapterMeta {
  return {
    verifiedAgainstDocsAndFixtures: true,
    liveAccountVerified: false,
    ...partial,
  };
}

export const ADAPTER_META: AdapterMeta[] = [
  meta({ id: "google_ads", displayName: "Google Ads", tier: "1", maturity: "stable", capabilities: ["read", "write", "oauth"], aliases: ["google", "adwords"], docsUrl: "https://developers.google.com/google-ads/api/docs/start", folder: "google-ads", apiVersion: "v18", approvalLeadTime: "Developer token Basic: often same-day; Standard: days–weeks", credentialsNeeded: ["GOOGLE_ADS_DEVELOPER_TOKEN", "OAuth refresh/access token"] }),
  meta({ id: "meta_ads", displayName: "Meta Ads (Facebook Ads / Instagram Ads)", tier: "1", maturity: "stable", capabilities: ["read", "write", "oauth"], aliases: ["facebook_ads", "facebook", "instagram_ads", "instagram", "fb"], docsUrl: "https://developers.facebook.com/docs/marketing-api/", folder: "meta-ads", apiVersion: "v21.0", approvalLeadTime: "ads_management App Review: days–weeks", credentialsNeeded: ["META_ACCESS_TOKEN", "META_APP_ID"] }),
  meta({ id: "tiktok_ads", displayName: "TikTok Ads", tier: "1", maturity: "stable", capabilities: ["read", "write", "oauth"], aliases: ["tiktok"], docsUrl: "https://business-api.tiktok.com/portal/docs/api-reference/v1.3", folder: "tiktok-ads", apiVersion: "v1.3", approvalLeadTime: "TikTok app + advertiser grant: days", credentialsNeeded: ["TIKTOK_ACCESS_TOKEN", "TIKTOK_ADVERTISER_ID"] }),
  meta({ id: "microsoft_ads", displayName: "Microsoft Advertising (Bing Ads)", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["bing_ads", "bing"], folder: "microsoft-ads", apiVersion: "v13", docsUrl: "https://learn.microsoft.com/en-us/advertising/guides/?view=bingads-13", approvalLeadTime: "Developer token production review: 1–5 business days", credentialsNeeded: ["MICROSOFT_ADS_DEVELOPER_TOKEN", "MICROSOFT_ADS_ACCESS_TOKEN"] }),
  meta({ id: "linkedin_ads", displayName: "LinkedIn Ads", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["linkedin"], folder: "linkedin-ads", apiVersion: "202411", docsUrl: "https://learn.microsoft.com/en-us/linkedin/marketing/", approvalLeadTime: "r_ads/rw_ads App Review: 1–2 weeks", credentialsNeeded: ["LINKEDIN_ACCESS_TOKEN"] }),
  meta({ id: "pinterest_ads", displayName: "Pinterest Ads", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["pinterest"], folder: "pinterest-ads", apiVersion: "v5", docsUrl: "https://developers.pinterest.com/docs/api/v5/", approvalLeadTime: "Ads scope review: days–weeks", credentialsNeeded: ["PINTEREST_ACCESS_TOKEN"] }),
  meta({ id: "snapchat_ads", displayName: "Snapchat Ads", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["snapchat", "snap"], folder: "snapchat-ads", apiVersion: "v1", docsUrl: "https://marketingapi.snapchat.com/docs/", approvalLeadTime: "Marketing API access: days", credentialsNeeded: ["SNAPCHAT_ACCESS_TOKEN"] }),
  meta({ id: "x_ads", displayName: "X Ads (Twitter Ads)", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["twitter_ads", "twitter"], folder: "x-ads", apiVersion: "12", docsUrl: "https://developer.x.com/en/docs/x-ads-api", approvalLeadTime: "Restricted Ads API access: often weeks", credentialsNeeded: ["X_ADS_ACCESS_TOKEN", "X_ADS_ACCOUNT_ID"] }),
  meta({ id: "reddit_ads", displayName: "Reddit Ads", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["reddit"], folder: "reddit-ads", apiVersion: "v3", docsUrl: "https://ads-api.reddit.com/docs/", approvalLeadTime: "Ads API partner access: days–weeks", credentialsNeeded: ["REDDIT_ACCESS_TOKEN"] }),
  meta({ id: "amazon_ads", displayName: "Amazon Ads (SP/SB/SD)", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["amazon"], folder: "amazon-ads", apiVersion: "v3", docsUrl: "https://advertising.amazon.com/API/docs/en-us", approvalLeadTime: "LWA + Ads API onboarding: 1–2 weeks", credentialsNeeded: ["AMAZON_ADS_CLIENT_ID", "AMAZON_ADS_REFRESH_TOKEN", "AMAZON_ADS_PROFILE_ID"] }),
  meta({ id: "apple_search_ads", displayName: "Apple Search Ads", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["apple"], folder: "apple-search-ads", apiVersion: "v5", docsUrl: "https://developer.apple.com/documentation/apple_search_ads", approvalLeadTime: "JWT client credentials: same day once certs ready", credentialsNeeded: ["APPLE_SEARCH_ADS_CLIENT_ID", "APPLE_SEARCH_ADS_KEY_ID"] }),
  meta({ id: "youtube_ads", displayName: "YouTube Ads (via Google Ads)", tier: "1", maturity: "beta", capabilities: ["read", "write", "oauth"], aliases: ["youtube"], folder: "youtube-ads", apiVersion: "v18", docsUrl: "https://developers.google.com/google-ads/api/docs/start", approvalLeadTime: "Same as Google Ads developer token", credentialsNeeded: ["GOOGLE_ADS_DEVELOPER_TOKEN", "GOOGLE_ADS_ACCESS_TOKEN"] }),
  meta({ id: "taboola", displayName: "Taboola", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "taboola", apiVersion: "v1.0", docsUrl: "https://developers.taboola.com/backstage-api/reference", approvalLeadTime: "Backstage API via AM: days", credentialsNeeded: ["TABOOLA_CLIENT_ID", "TABOOLA_CLIENT_SECRET"] }),
  meta({ id: "outbrain", displayName: "Outbrain", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "outbrain", apiVersion: "v0.1", docsUrl: "https://www.outbrain.com/amplify/api/", approvalLeadTime: "Amplify token: same day once approved", credentialsNeeded: ["OUTBRAIN_ACCESS_TOKEN"] }),
  meta({ id: "criteo", displayName: "Criteo", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "criteo", apiVersion: "2024-10", docsUrl: "https://developers.criteo.com/marketing-solutions/docs", approvalLeadTime: "Consent: days–weeks", credentialsNeeded: ["CRITEO_CLIENT_ID", "CRITEO_CLIENT_SECRET"] }),
  meta({ id: "yandex_direct", displayName: "Yandex Direct", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["yandex"], folder: "yandex-direct", apiVersion: "v5", docsUrl: "https://yandex.com/dev/direct/doc/dg/concepts/about.html", approvalLeadTime: "OAuth + Direct: days", credentialsNeeded: ["YANDEX_DIRECT_TOKEN"] }),
  meta({ id: "baidu", displayName: "Baidu Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "baidu", apiVersion: "v2", docsUrl: "https://dev2.baidu.com/", approvalLeadTime: "Open platform partner: weeks (regional)", credentialsNeeded: ["BAIDU_ACCESS_TOKEN"] }),
  meta({ id: "naver", displayName: "Naver Search Ad", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "naver", apiVersion: "v2", docsUrl: "https://naver.github.io/searchad-apidoc/", approvalLeadTime: "Search Ad API license: days", credentialsNeeded: ["NAVER_API_KEY", "NAVER_SECRET_KEY"] }),
  meta({ id: "spotify_ads", displayName: "Spotify Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["spotify"], folder: "spotify-ads", apiVersion: "v3", docsUrl: "https://developer.spotify.com/documentation/ads-api", approvalLeadTime: "Ads API access: 1–2 weeks", credentialsNeeded: ["SPOTIFY_ADS_ACCESS_TOKEN"] }),
  meta({ id: "allegro_ads", displayName: "Allegro Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["allegro"], folder: "allegro-ads", apiVersion: "v1", docsUrl: "https://developer.allegro.pl/documentation/", approvalLeadTime: "REST app registration: same day", credentialsNeeded: ["ALLEGRO_ACCESS_TOKEN"] }),
  meta({ id: "mercado_libre_ads", displayName: "Mercado Libre Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["mercadolibre"], folder: "mercado-libre-ads", apiVersion: "v2", docsUrl: "https://developers.mercadolibre.com.ar/en_us/advertising", approvalLeadTime: "Partner by country: days–weeks", credentialsNeeded: ["MERCADOLIBRE_ACCESS_TOKEN"] }),
  meta({ id: "etsy_ads", displayName: "Etsy Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["etsy"], folder: "etsy-ads", apiVersion: "v3", docsUrl: "https://developers.etsy.com/documentation/", approvalLeadTime: "Open API key: same day", credentialsNeeded: ["ETSY_ACCESS_TOKEN", "ETSY_API_KEY"] }),
  meta({ id: "ebay_promoted", displayName: "eBay Promoted Listings", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["ebay"], folder: "ebay-promoted", apiVersion: "v1", docsUrl: "https://developer.ebay.com/api-docs/sell/marketing/overview.html", approvalLeadTime: "Marketing API keyset: days", credentialsNeeded: ["EBAY_ACCESS_TOKEN"] }),
  meta({ id: "the_trade_desk", displayName: "The Trade Desk", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["ttd"], folder: "the-trade-desk", apiVersion: "v3", docsUrl: "https://partner.thetradedesk.com/v3/portal/api/doc/InfoAboutTheApi", approvalLeadTime: "Partner contract: weeks", credentialsNeeded: ["TTD_ACCESS_TOKEN", "TTD_PARTNER_ID"] }),
  meta({ id: "adroll", displayName: "AdRoll", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "adroll", apiVersion: "v1", docsUrl: "https://developers.adroll.com/", approvalLeadTime: "API token: same day for approved advertisers", credentialsNeeded: ["ADROLL_ACCESS_TOKEN"] }),
  meta({ id: "google_merchant", displayName: "Google Merchant / Shopping", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["merchant_center"], folder: "google-merchant", apiVersion: "v1", docsUrl: "https://developers.google.com/shopping-content/guides/quickstart", approvalLeadTime: "Cloud OAuth: same week", credentialsNeeded: ["GOOGLE_MERCHANT_ACCESS_TOKEN", "GOOGLE_MERCHANT_ID"] }),
  meta({ id: "quora_ads", displayName: "Quora Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["quora"], folder: "quora-ads", apiVersion: "v1", docsUrl: "https://www.quora.com/ads", approvalLeadTime: "Partner-gated: weeks if granted", credentialsNeeded: ["QUORA_ADS_ACCESS_TOKEN"] }),
  meta({ id: "shopee_ads", displayName: "Shopee Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["shopee"], folder: "shopee-ads", apiVersion: "v2", docsUrl: "https://open.shopee.com/documents", approvalLeadTime: "Open Platform partner: weeks (regional)", credentialsNeeded: ["SHOPEE_PARTNER_ID", "SHOPEE_ACCESS_TOKEN"] }),
  meta({ id: "lazada_ads", displayName: "Lazada Ads", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: ["lazada"], folder: "lazada-ads", apiVersion: "v1", docsUrl: "https://open.lazada.com/doc/doc.htm", approvalLeadTime: "Open Platform: weeks (regional)", credentialsNeeded: ["LAZADA_APP_KEY", "LAZADA_ACCESS_TOKEN"] }),
  meta({ id: "pinterest_shopping", displayName: "Pinterest Shopping", tier: "1", maturity: "beta", capabilities: ["read", "oauth"], aliases: [], folder: "pinterest-shopping", apiVersion: "v5", docsUrl: "https://developers.pinterest.com/docs/api/v5/", approvalLeadTime: "Same Pinterest ads/catalogs scopes", credentialsNeeded: ["PINTEREST_ACCESS_TOKEN"] }),
  meta({ id: "ceneo", displayName: "Ceneo Ads", tier: "3", maturity: "import_only", capabilities: ["csv_import", "import_only"], aliases: [], folder: "ceneo", apiVersion: "n/a", docsUrl: "https://www.ceneo.pl/", approvalLeadTime: "n/a", credentialsNeeded: ["CSV export"], notes: "No public ads management API for third-party automation." }),
  meta({ id: "wp_ads", displayName: "Wirtualna Polska / WP Ads", tier: "3", maturity: "import_only", capabilities: ["csv_import", "import_only"], aliases: ["wp"], folder: "wp-ads", apiVersion: "n/a", docsUrl: "https://advertising.wp.pl/", approvalLeadTime: "n/a", credentialsNeeded: ["CSV export"], notes: "No public self-serve ads API." }),
  meta({ id: "csv", displayName: "CSV / Google Sheets (any channel)", tier: "csv", maturity: "stable", capabilities: ["read", "csv_import"], aliases: ["sheets", "google_sheets"], folder: "csv", apiVersion: "n/a", docsUrl: "https://github.com/kodujemyitpl/RoasForge", approvalLeadTime: "n/a", credentialsNeeded: ["CSV file path"] }),
];

type Factory = () => AdPlatformAdapter;

const factories: Record<string, Factory> = {
  google_ads: () => new GoogleAdsAdapter(),
  meta_ads: () => new MetaAdsAdapter(),
  tiktok_ads: () => new TikTokAdsAdapter(),
  microsoft_ads: () => new MicrosoftAdsAdapter(),
  linkedin_ads: () => new LinkedinAdsAdapter(),
  pinterest_ads: () => new PinterestAdsAdapter(),
  snapchat_ads: () => new SnapchatAdsAdapter(),
  x_ads: () => new XAdsAdapter(),
  reddit_ads: () => new RedditAdsAdapter(),
  amazon_ads: () => new AmazonAdsAdapter(),
  apple_search_ads: () => new AppleSearchAdsAdapter(),
  youtube_ads: () => new YoutubeAdsAdapter(),
  quora_ads: () => new QuoraAdsAdapter(),
  taboola: () => new TaboolaAdapter(),
  outbrain: () => new OutbrainAdapter(),
  criteo: () => new CriteoAdapter(),
  yandex_direct: () => new YandexDirectAdapter(),
  baidu: () => new BaiduAdapter(),
  naver: () => new NaverAdapter(),
  spotify_ads: () => new SpotifyAdsAdapter(),
  allegro_ads: () => new AllegroAdsAdapter(),
  ceneo: () => new CeneoAdapter(),
  wp_ads: () => new WpAdsAdapter(),
  mercado_libre_ads: () => new MercadoLibreAdsAdapter(),
  etsy_ads: () => new EtsyAdsAdapter(),
  ebay_promoted: () => new EbayPromotedAdapter(),
  shopee_ads: () => new ShopeeAdsAdapter(),
  lazada_ads: () => new LazadaAdsAdapter(),
  the_trade_desk: () => new TheTradeDeskAdapter(),
  adroll: () => new AdrollAdapter(),
  google_merchant: () => new GoogleMerchantAdapter(),
  pinterest_shopping: () => new PinterestShoppingAdapter(),
  csv: () => new CsvAdsAdapter(),
};

export function createAdapter(id: PlatformId | string): AdPlatformAdapter {
  const found = ADAPTER_META.find((m) => m.id === id || m.aliases.includes(String(id)));
  const key = found?.id ?? id;
  const factory = factories[key];
  if (!factory) {
    return new ImportOnlyAdapter(key as PlatformId, String(id), {
      apiVersion: "n/a",
      docsUrl: "https://github.com/kodujemyitpl/RoasForge",
      credentialsNeeded: ["CSV"],
      approvalLeadTime: "n/a",
      verifiedAgainstDocsAndFixtures: false,
      liveAccountVerified: false,
      notes: "Unknown platform — use CSV adapter.",
    });
  }
  return factory();
}

export function listAdapters(): AdapterMeta[] {
  return ADAPTER_META;
}
