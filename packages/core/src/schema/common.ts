import { z } from "zod";

/** Supported ad platforms — used for GitHub discoverability and registry keys. */
export const PlatformId = z.enum([
  "google_ads",
  "meta_ads",
  "tiktok_ads",
  "microsoft_ads",
  "linkedin_ads",
  "pinterest_ads",
  "snapchat_ads",
  "x_ads",
  "reddit_ads",
  "amazon_ads",
  "apple_search_ads",
  "youtube_ads",
  "quora_ads",
  "taboola",
  "outbrain",
  "criteo",
  "yandex_direct",
  "baidu",
  "naver",
  "spotify_ads",
  "allegro_ads",
  "ceneo",
  "wp_ads",
  "mercado_libre_ads",
  "etsy_ads",
  "ebay_promoted",
  "shopee_ads",
  "lazada_ads",
  "the_trade_desk",
  "adroll",
  "google_merchant",
  "pinterest_shopping",
  "csv",
]);
export type PlatformId = z.infer<typeof PlatformId>;

export const AdapterTier = z.enum(["1", "2", "3", "csv"]);
export type AdapterTier = z.infer<typeof AdapterTier>;

export const AdapterCapability = z.enum([
  "read",
  "write",
  "csv_import",
  "oauth",
  "import_only",
]);
export type AdapterCapability = z.infer<typeof AdapterCapability>;

export const Money = z.object({
  amount: z.number(),
  currency: z.string().length(3).default("USD"),
});
export type Money = z.infer<typeof Money>;

export const DateRange = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type DateRange = z.infer<typeof DateRange>;

export const AdAccount = z.object({
  id: z.string(),
  platform: PlatformId,
  name: z.string(),
  currency: z.string().length(3),
  timezone: z.string().optional(),
  status: z.enum(["active", "paused", "disabled", "unknown"]).default("active"),
});
export type AdAccount = z.infer<typeof AdAccount>;

export const Campaign = z.object({
  id: z.string(),
  accountId: z.string(),
  platform: PlatformId,
  name: z.string(),
  status: z.enum(["active", "paused", "removed", "unknown"]),
  channelType: z.string().optional(),
  objective: z.string().optional(),
  dailyBudget: Money.optional(),
  lifetimeBudget: Money.optional(),
  bidStrategy: z.string().optional(),
  raw: z.record(z.unknown()).optional(),
});
export type Campaign = z.infer<typeof Campaign>;

export const AdSet = z.object({
  id: z.string(),
  campaignId: z.string(),
  accountId: z.string(),
  platform: PlatformId,
  name: z.string(),
  status: z.enum(["active", "paused", "removed", "unknown"]),
  dailyBudget: Money.optional(),
  bidAmount: Money.optional(),
  targeting: z.record(z.unknown()).optional(),
  raw: z.record(z.unknown()).optional(),
});
export type AdSet = z.infer<typeof AdSet>;

export const Ad = z.object({
  id: z.string(),
  adSetId: z.string().optional(),
  campaignId: z.string(),
  accountId: z.string(),
  platform: PlatformId,
  name: z.string(),
  status: z.enum(["active", "paused", "removed", "unknown"]),
  creativeType: z.string().optional(),
  raw: z.record(z.unknown()).optional(),
});
export type Ad = z.infer<typeof Ad>;

export const InsightRow = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  platform: PlatformId,
  accountId: z.string(),
  campaignId: z.string().optional(),
  adSetId: z.string().optional(),
  adId: z.string().optional(),
  impressions: z.number().nonnegative().default(0),
  clicks: z.number().nonnegative().default(0),
  spend: z.number().nonnegative().default(0),
  currency: z.string().length(3).default("USD"),
  conversions: z.number().nonnegative().default(0),
  conversionValue: z.number().nonnegative().default(0),
  reach: z.number().nonnegative().optional(),
  videoViews: z.number().nonnegative().optional(),
  frequency: z.number().nonnegative().optional(),
  ctr: z.number().optional(),
  cpc: z.number().optional(),
  cpm: z.number().optional(),
  platformRoas: z.number().optional(),
});
export type InsightRow = z.infer<typeof InsightRow>;

export const ChangeAction = z.enum([
  "pause_campaign",
  "enable_campaign",
  "set_budget",
  "set_bid",
  "reallocate_budget",
  "pause_ad",
  "enable_ad",
  "custom",
]);
export type ChangeAction = z.infer<typeof ChangeAction>;

export const ProposedChange = z.object({
  id: z.string(),
  platform: PlatformId,
  accountId: z.string(),
  entityType: z.enum(["campaign", "adset", "ad", "account"]),
  entityId: z.string(),
  action: ChangeAction,
  description: z.string(),
  rationale: z.string(),
  before: z.record(z.unknown()).optional(),
  after: z.record(z.unknown()),
  estimatedImpact: z
    .object({
      spendDelta: z.number().optional(),
      profitDelta: z.number().optional(),
      risk: z.enum(["low", "medium", "high"]).optional(),
    })
    .optional(),
  requiresApproval: z.literal(true).default(true),
  createdAt: z.string().datetime().optional(),
});
export type ProposedChange = z.infer<typeof ProposedChange>;

export const ApplyResult = z.object({
  changeId: z.string(),
  success: z.boolean(),
  dryRun: z.boolean(),
  message: z.string(),
  rollbackToken: z.string().optional(),
  appliedAt: z.string().datetime().optional(),
  idempotencyKey: z.string().optional(),
});
export type ApplyResult = z.infer<typeof ApplyResult>;

export const AuthStatus = z.object({
  authenticated: z.boolean(),
  platform: PlatformId,
  expiresAt: z.string().datetime().optional(),
  scopes: z.array(z.string()).optional(),
  message: z.string().optional(),
});
export type AuthStatus = z.infer<typeof AuthStatus>;
