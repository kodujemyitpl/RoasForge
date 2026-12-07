import { randomUUID } from "node:crypto";
import type {
  Ad,
  AdAccount,
  AdPlatformAdapter,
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
} from "@roasforge/core";

export abstract class BaseAdapter implements AdPlatformAdapter {
  abstract readonly id: PlatformId;
  abstract readonly displayName: string;
  abstract readonly tier: AdapterTier;
  abstract readonly capabilities: ReadonlyArray<AdapterCapability>;
  readonly docsUrl?: string;

  abstract auth(): Promise<AuthStatus>;
  abstract listAccounts(): Promise<AdAccount[]>;
  abstract fetchCampaigns(accountId: string): Promise<Campaign[]>;
  abstract fetchInsights(
    accountId: string,
    range: DateRange,
    opts?: { campaignIds?: string[]; level?: "account" | "campaign" | "adset" | "ad" },
  ): Promise<InsightRow[]>;

  async fetchAdSets(_accountId: string, _campaignId?: string): Promise<AdSet[]> {
    return [];
  }

  async fetchAds(_accountId: string, _campaignId?: string): Promise<Ad[]> {
    return [];
  }

  async proposeChange(
    accountId: string,
    change: Omit<ProposedChange, "id" | "platform" | "requiresApproval">,
  ): Promise<ProposedChange> {
    return {
      ...change,
      id: randomUUID(),
      platform: this.id,
      accountId: change.accountId || accountId,
      requiresApproval: true,
      createdAt: new Date().toISOString(),
    };
  }

  async applyChange(
    change: ProposedChange,
    opts: { dryRun: boolean; approved: boolean },
  ): Promise<ApplyResult> {
    if (!opts.approved) {
      return {
        changeId: change.id,
        success: false,
        dryRun: opts.dryRun,
        message: "Explicit approval required. Pass --approve after reviewing the plan.",
      };
    }
    if (opts.dryRun || this.tier !== "1" || !this.capabilities.includes("write")) {
      return {
        changeId: change.id,
        success: true,
        dryRun: true,
        message:
          this.tier === "1" && this.capabilities.includes("write")
            ? "Dry-run OK. Re-run with --approve and ROASFORGE_DRY_RUN=false to apply."
            : `Write not implemented for ${this.displayName} (tier ${this.tier}). Proposal recorded only.`,
      };
    }
    return this.applyWrite(change);
  }

  protected async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    return {
      changeId: change.id,
      success: false,
      dryRun: false,
      message: `applyWrite not implemented for ${this.id}`,
    };
  }

  async rollback(rollbackToken: string): Promise<ApplyResult> {
    return {
      changeId: rollbackToken,
      success: false,
      dryRun: true,
      message: `Rollback token ${rollbackToken} — restore previous state via audit log / platform UI if write was applied.`,
    };
  }
}

/** Stub adapter for Tier 3 platforms — schema + CSV import path. */
export class StubAdapter extends BaseAdapter {
  constructor(
    readonly id: PlatformId,
    readonly displayName: string,
    readonly docsUrl?: string,
  ) {
    super();
  }

  readonly tier = "3" as const;
  readonly capabilities = ["stub", "csv_import"] as const;

  async auth(): Promise<AuthStatus> {
    return {
      authenticated: false,
      platform: this.id,
      message: `${this.displayName} is a Tier 3 stub. Import CSV or contribute a real client — see CONTRIBUTING.md.`,
    };
  }

  async listAccounts(): Promise<AdAccount[]> {
    return [];
  }

  async fetchCampaigns(): Promise<Campaign[]> {
    return [];
  }

  async fetchInsights(): Promise<InsightRow[]> {
    return [];
  }
}

/** Read-only Tier 2 adapter base — real API shapes, writes TODO. */
export abstract class ReadOnlyAdapter extends BaseAdapter {
  readonly tier = "2" as const;
  readonly capabilities = ["read"] as const;

  protected async applyWrite(change: ProposedChange): Promise<ApplyResult> {
    return {
      changeId: change.id,
      success: false,
      dryRun: true,
      message: `TODO: guarded writes for ${this.displayName} are not implemented yet.`,
    };
  }
}
