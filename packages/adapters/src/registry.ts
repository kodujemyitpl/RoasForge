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
import { StubAdapter } from "./base.js";

export const ADAPTER_META: AdapterMeta[] = [
  { id: "google_ads", displayName: "Google Ads", tier: "1", capabilities: ["read", "write"], aliases: ["google", "adwords", "youtube"], docsUrl: "https://developers.google.com/google-ads/api/docs/start", folder: "google-ads" },
  { id: "meta_ads", displayName: "Meta Ads (Facebook Ads / Instagram Ads)", tier: "1", capabilities: ["read", "write"], aliases: ["facebook_ads", "facebook", "instagram_ads", "instagram", "fb"], docsUrl: "https://developers.facebook.com/docs/marketing-api/", folder: "meta-ads" },
  { id: "tiktok_ads", displayName: "TikTok Ads", tier: "1", capabilities: ["read", "write"], aliases: ["tiktok"], docsUrl: "https://business-api.tiktok.com/portal/docs/api-reference/v1.3", folder: "tiktok-ads" },
  { id: "microsoft_ads", displayName: "Microsoft Advertising (Bing Ads)", tier: "2", capabilities: ["read"], aliases: ["bing_ads", "bing"], folder: "microsoft-ads" },
  { id: "linkedin_ads", displayName: "LinkedIn Ads", tier: "2", capabilities: ["read"], aliases: ["linkedin"], folder: "linkedin-ads" },
  { id: "pinterest_ads", displayName: "Pinterest Ads", tier: "2", capabilities: ["read"], aliases: ["pinterest"], folder: "pinterest-ads" },
  { id: "snapchat_ads", displayName: "Snapchat Ads", tier: "2", capabilities: ["read"], aliases: ["snapchat", "snap"], folder: "snapchat-ads" },
  { id: "x_ads", displayName: "X Ads (Twitter Ads)", tier: "2", capabilities: ["read"], aliases: ["twitter_ads", "twitter"], folder: "x-ads" },
  { id: "reddit_ads", displayName: "Reddit Ads", tier: "2", capabilities: ["read"], aliases: ["reddit"], folder: "reddit-ads" },
  { id: "amazon_ads", displayName: "Amazon Ads (Sponsored Products)", tier: "2", capabilities: ["read"], aliases: ["amazon"], folder: "amazon-ads" },
  { id: "apple_search_ads", displayName: "Apple Search Ads", tier: "2", capabilities: ["read"], aliases: ["apple"], folder: "apple-search-ads" },
  { id: "youtube_ads", displayName: "YouTube Ads (via Google Ads)", tier: "2", capabilities: ["read"], aliases: ["youtube"], folder: "youtube-ads" },
  { id: "quora_ads", displayName: "Quora Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["quora"], folder: "quora-ads" },
  { id: "taboola", displayName: "Taboola", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "taboola" },
  { id: "outbrain", displayName: "Outbrain", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "outbrain" },
  { id: "criteo", displayName: "Criteo", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "criteo" },
  { id: "yandex_direct", displayName: "Yandex Direct", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["yandex"], folder: "yandex-direct" },
  { id: "baidu", displayName: "Baidu Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "baidu" },
  { id: "naver", displayName: "Naver Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "naver" },
  { id: "spotify_ads", displayName: "Spotify Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["spotify"], folder: "spotify-ads" },
  { id: "allegro_ads", displayName: "Allegro Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["allegro"], folder: "allegro-ads" },
  { id: "ceneo", displayName: "Ceneo Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "ceneo" },
  { id: "wp_ads", displayName: "Wirtualna Polska / WP Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["wp"], folder: "wp-ads" },
  { id: "mercado_libre_ads", displayName: "Mercado Libre Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["mercadolibre"], folder: "mercado-libre-ads" },
  { id: "etsy_ads", displayName: "Etsy Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["etsy"], folder: "etsy-ads" },
  { id: "ebay_promoted", displayName: "eBay Promoted Listings", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["ebay"], folder: "ebay-promoted" },
  { id: "shopee_ads", displayName: "Shopee Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["shopee"], folder: "shopee-ads" },
  { id: "lazada_ads", displayName: "Lazada Ads", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["lazada"], folder: "lazada-ads" },
  { id: "the_trade_desk", displayName: "The Trade Desk", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["ttd"], folder: "the-trade-desk" },
  { id: "adroll", displayName: "AdRoll", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "adroll" },
  { id: "google_merchant", displayName: "Google Merchant / Shopping", tier: "3", capabilities: ["stub", "csv_import"], aliases: ["merchant_center"], folder: "google-merchant" },
  { id: "pinterest_shopping", displayName: "Pinterest Shopping", tier: "3", capabilities: ["stub", "csv_import"], aliases: [], folder: "pinterest-shopping" },
  { id: "csv", displayName: "CSV / Google Sheets (any channel)", tier: "csv", capabilities: ["read", "csv_import"], aliases: ["sheets", "google_sheets"], folder: "csv" },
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
  const meta = ADAPTER_META.find(
    (m) => m.id === id || m.aliases.includes(String(id)),
  );
  const key = meta?.id ?? id;
  const factory = factories[key];
  if (!factory) {
    return new StubAdapter(key as PlatformId, String(id));
  }
  return factory();
}

export function listAdapters(): AdapterMeta[] {
  return ADAPTER_META;
}
