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
  MaturityStatus,
  ApiAccessNotes,
} from "@roasforge/core";
import { RoasForgeError } from "@roasforge/core";

/** In-memory idempotency for a process lifetime (also persisted by CLI audit log). */
const appliedKeys = new Map<string, ApplyResult>();

export abstract class BaseAdapter implements AdPlatformAdapter {
  abstract readonly id: PlatformId;
  abstract readonly displayName: string;
  abstract readonly tier: AdapterTier;
  abstract readonly capabilities: ReadonlyArray<AdapterCapability>;
  abstract readonly maturity: MaturityStatus;
  abstract readonly api: ApiAccessNotes;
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
    opts: { dryRun: boolean; approved: boolean; idempotencyKey?: string },
  ): Promise<ApplyResult> {
    if (!opts.approved) {
      throw new RoasForgeError(
        "APPROVAL_REQUIRED",
        "Explicit approval required. Pass --approve after reviewing the plan.",
        { platform: this.id },
      );
    }

    const key = opts.idempotencyKey ?? `${change.id}:${change.action}:${change.entityId}`;
    const prior = appliedKeys.get(key);
    if (prior && !opts.dryRun) {
      return {
        ...prior,
        message: `Idempotent replay: ${prior.message}`,
      };
    }

    if (opts.dryRun) {
      return {
        changeId: change.id,
        success: true,
        dryRun: true,
        message: this.capabilities.includes("write")
          ? `Dry-run OK for ${this.displayName} ${change.action} on ${change.entityId}. Re-run with ROASFORGE_DRY_RUN=false to apply.`
          : `Dry-run recorded. Live writes not available for ${this.displayName} (${this.maturity}).`,
      };
    }

    if (!this.capabilities.includes("write")) {
      throw new RoasForgeError(
        "UNSUPPORTED_ACTION",
        `Writes are not enabled for ${this.displayName} (maturity=${this.maturity}).`,
        { platform: this.id },
      );
    }

    const result = await this.applyWrite(change);
    if (result.success) appliedKeys.set(key, result);
    return result;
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

/** Import-only adapter — no public/partner API usable for third-party automation. */
export class ImportOnlyAdapter extends BaseAdapter {
  readonly tier = "3" as const;
  readonly capabilities = ["csv_import", "import_only"] as const;
  readonly maturity = "import_only" as const;
  readonly docsUrl: string;

  constructor(
    readonly id: PlatformId,
    readonly displayName: string,
    readonly api: ApiAccessNotes,
  ) {
    super();
    this.docsUrl = api.docsUrl;
  }

  async auth(): Promise<AuthStatus> {
    return {
      authenticated: false,
      platform: this.id,
      message: `${this.displayName} is Import-only: ${this.api.notes ?? "no usable public ads API for third-party tools"}. Use CSV import.`,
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
