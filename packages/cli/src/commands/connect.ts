import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { saveTokens } from "@roasforge/core";
import { createAdapter } from "@roasforge/adapters";
import { resolveAdapterMeta } from "../resolve-platform.js";
import {
  PLATFORM_ENV_KEYS,
  PLATFORM_REQUIRED_SIGNALS,
} from "../platform-credentials.js";

function metaCredentials(meta: ReturnType<typeof resolveAdapterMeta>): string[] {
  const fromApi = meta?.api?.credentialsNeeded;
  if (fromApi?.length) return fromApi;
  if (meta?.credentialsNeeded?.length) return meta.credentialsNeeded;
  return PLATFORM_ENV_KEYS[meta?.id ?? ""] ?? [];
}

export async function runConnect(
  platformInput: string,
  opts: { token?: string; accountId?: string; save?: boolean },
): Promise<number> {
  const meta = resolveAdapterMeta(platformInput);
  if (!meta) {
    console.error(`Unknown platform "${platformInput}". Try: roasforge platforms`);
    return 1;
  }

  const adapter = createAdapter(meta.id);
  console.log(`\nConnect: ${meta.displayName} (${meta.id})`);
  console.log(`Tier: ${meta.tier}${meta.maturity ? ` | maturity: ${meta.maturity}` : ""}`);

  const docs =
    meta.docsUrl ?? meta.api?.docsUrl ?? adapter.docsUrl;
  if (docs) console.log(`Docs: ${docs}`);

  const creds = metaCredentials(meta);
  if (creds.length > 0) {
    console.log("\nCredentials / setup (from registry):");
    for (const c of creds) console.log(`  • ${c}`);
  }

  const envKeys = PLATFORM_ENV_KEYS[meta.id] ?? [];
  if (envKeys.length > 0) {
    console.log("\nEnvironment variables (copy to .env):");
    for (const k of envKeys) console.log(`  ${k}=`);
  }

  const required = PLATFORM_REQUIRED_SIGNALS[meta.id] ?? [];
  if (required.length > 0) {
    console.log("\nMinimum to run doctor:");
    console.log(`  ${required.join(" and/or vault access token")}`);
  }

  if (meta.api?.approvalLeadTime) {
    console.log(`\nAPI access lead time: ${meta.api.approvalLeadTime}`);
  }
  if (meta.api?.notes) {
    console.log(`Note: ${meta.api.notes}`);
  }

  console.log(
    "\nOAuth: create a developer app on the platform, complete OAuth, then paste the long-lived access token below or set the env vars above.",
  );

  const shouldSave = opts.save !== false;
  let accessToken = opts.token?.trim();

  if (shouldSave && !accessToken) {
    const rl = readline.createInterface({ input, output });
    try {
      const answer = await rl.question(
        "Save access token to encrypted vault? (leave blank to skip) ",
      );
      accessToken = answer.trim() || undefined;
    } finally {
      rl.close();
    }
  }

  if (accessToken) {
    saveTokens({
      platform: meta.id,
      accessToken,
      accountId: opts.accountId,
      updatedAt: new Date().toISOString(),
    });
    console.log(`\nOK Saved vault entry for ${meta.id} (access token not shown).`);
    console.log(`Run: roasforge doctor`);
    return 0;
  }

  console.log("\nNo token saved. Set env vars and run: roasforge doctor");
  return 0;
}