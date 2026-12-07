import type {
  AdAccount,
  AuthStatus,
  Campaign,
  DateRange,
  InsightRow,
} from "@roasforge/core";
import { BaseAdapter } from "../base.js";
import { apiNotes } from "../http/rest.js";

/**
 * Template for a new ad platform adapter.
 * 1. Rename folder + class + platform id
 * 2. Implement auth + fetch* methods
 * 3. Add normalize* fixture tests
 * 4. Register in ../registry.ts
 */
export class TemplateAdsAdapter extends BaseAdapter {
  readonly id = "csv" as const; // replace with your PlatformId
  readonly displayName = "Template Ads";
  readonly tier = "1" as const;
  readonly capabilities = ["read", "oauth"] as const;
  readonly maturity = "beta" as const;
  readonly api = apiNotes({
    apiVersion: "v1",
    docsUrl: "https://example.com/docs",
    credentialsNeeded: ["TEMPLATE_ACCESS_TOKEN"],
    approvalLeadTime: "varies",
  });
  readonly docsUrl = this.api.docsUrl;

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
