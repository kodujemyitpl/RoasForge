import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
} from "@roasforge/core";
import { ReadOnlyAdapter } from "../base.js";

/**
 * Template for a new ad platform adapter.
 * 1. Rename folder + class + platform id
 * 2. Implement auth + fetch* methods
 * 3. Add normalize* fixture tests
 * 4. Register in ../registry.ts
 */
export class TemplateAdsAdapter extends ReadOnlyAdapter {
  readonly id = "csv" as const; // replace with your PlatformId
  readonly displayName = "Template Ads";
  readonly docsUrl = "https://example.com/docs";

  async auth(): Promise<AuthStatus> {
    return { authenticated: false, platform: this.id, message: "Implement me" };
  }

  async listAccounts(): Promise<AdAccount[]> {
    return [];
  }

  async fetchCampaigns(_accountId: string): Promise<Campaign[]> {
    return [];
  }

  async fetchInsights(
    _accountId: string,
    _range: DateRange,
  ): Promise<InsightRow[]> {
    return [];
  }
}
