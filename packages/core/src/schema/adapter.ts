import type {
  Ad,
  AdAccount,
  AdSet,
  ApplyResult,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
  PlatformId,
  ProposedChange,
  AdapterTier,
  AdapterCapability,
} from "./common.js";

/**
 * Unified plugin interface for every ad platform adapter.
 * Implement this to add Google Ads, Meta Ads, TikTok Ads, Microsoft Ads, etc.
 */
export interface AdPlatformAdapter {
  /** Stable id, e.g. "google_ads", "meta_ads", "tiktok_ads" */
  readonly id: PlatformId;
  /** Human-readable name for docs & GitHub SEO, e.g. "Google Ads" */
  readonly displayName: string;
  /** Implementation maturity */
  readonly tier: AdapterTier;
  readonly capabilities: ReadonlyArray<AdapterCapability>;
  /** Official API docs URL (for contributors) */
  readonly docsUrl?: string;

  /** Validate credentials / OAuth tokens without fetching data. */
  auth(): Promise<AuthStatus>;

  /** List accessible ad accounts. */
  listAccounts(): Promise<AdAccount[]>;

  fetchCampaigns(accountId: string): Promise<Campaign[]>;
  fetchAdSets(accountId: string, campaignId?: string): Promise<AdSet[]>;
  fetchAds(accountId: string, campaignId?: string): Promise<Ad[]>;

  /** Daily insights normalized to the common InsightRow schema. */
  fetchInsights(
    accountId: string,
    range: DateRange,
    opts?: { campaignIds?: string[]; level?: "account" | "campaign" | "adset" | "ad" },
  ): Promise<InsightRow[]>;

  /**
   * Propose a change (never mutates). Guardrails run before apply.
   * Tier 2/3 may return a TODO proposal that cannot be applied yet.
   */
  proposeChange(
    accountId: string,
    change: Omit<ProposedChange, "id" | "platform" | "requiresApproval">,
  ): Promise<ProposedChange>;

  /**
   * Apply an approved change. Must respect dry-run / approval flags.
   * Never auto-apply. Writes require explicit approval + guardrail pass.
   */
  applyChange(
    change: ProposedChange,
    opts: { dryRun: boolean; approved: boolean },
  ): Promise<ApplyResult>;

  /** Roll back a previously applied change using its rollback token. */
  rollback(rollbackToken: string): Promise<ApplyResult>;
}

export interface AdapterMeta {
  id: PlatformId;
  displayName: string;
  tier: AdapterTier;
  capabilities: AdapterCapability[];
  aliases: string[];
  docsUrl?: string;
  folder: string;
}
