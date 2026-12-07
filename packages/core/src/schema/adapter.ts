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
import type { ApiAccessNotes, MaturityStatus } from "./maturity.js";

/**
 * Unified plugin interface for every ad platform adapter.
 * Implement this to add Google Ads, Meta Ads, TikTok Ads, Microsoft Ads, etc.
 */
export interface AdPlatformAdapter {
  readonly id: PlatformId;
  readonly displayName: string;
  readonly tier: AdapterTier;
  readonly capabilities: ReadonlyArray<AdapterCapability>;
  readonly maturity: MaturityStatus;
  readonly api: ApiAccessNotes;
  readonly docsUrl?: string;

  auth(): Promise<AuthStatus>;
  listAccounts(): Promise<AdAccount[]>;
  fetchCampaigns(accountId: string): Promise<Campaign[]>;
  fetchAdSets(accountId: string, campaignId?: string): Promise<AdSet[]>;
  fetchAds(accountId: string, campaignId?: string): Promise<Ad[]>;
  fetchInsights(
    accountId: string,
    range: DateRange,
    opts?: { campaignIds?: string[]; level?: "account" | "campaign" | "adset" | "ad" },
  ): Promise<InsightRow[]>;
  proposeChange(
    accountId: string,
    change: Omit<ProposedChange, "id" | "platform" | "requiresApproval">,
  ): Promise<ProposedChange>;
  applyChange(
    change: ProposedChange,
    opts: { dryRun: boolean; approved: boolean; idempotencyKey?: string },
  ): Promise<ApplyResult>;
  rollback(rollbackToken: string): Promise<ApplyResult>;
}

export interface AdapterMeta {
  id: PlatformId;
  displayName: string;
  tier: AdapterTier;
  capabilities: AdapterCapability[];
  maturity: MaturityStatus;
  aliases: string[];
  docsUrl?: string;
  folder: string;
  apiVersion: string;
  approvalLeadTime: string;
  credentialsNeeded: string[];
  verifiedAgainstDocsAndFixtures: boolean;
  liveAccountVerified: boolean;
  notes?: string;
}
