import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import type { AdapterMeta } from "@roasforge/core";
import { saveTokens } from "@roasforge/core";
import { createAdapter } from "@roasforge/adapters";
import { resolveAdapterMeta } from "../resolve-platform.js";
import {
  PLATFORM_ENV_KEYS,
  PLATFORM_REQUIRED_SIGNALS,
} from "../platform-credentials.js";

function metaCredentials(meta: AdapterMeta): string[] {
  if (meta.credentialsNeeded?.length) return meta.credentialsNeeded;
  const apiCreds = (meta as { api?: { credentialsNeeded?: string[] } }).api
    ?.credentialsNeeded;
  if (apiCreds?.length) return apiCreds;
  return PLATFORM_ENV_KEYS[meta.id] ?? [];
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
  const maturity =
    meta.maturity ??
    ("maturity" in adapter
      ? (adapter as { maturity?: string }).maturity
      : undefined);
  console.log(`Tier: ${meta.tier}${maturity ? ` | maturity: ${maturity}` : ""}`);

  const docs =
    meta.docsUrl ??
    (adapter as { api?: { docsUrl?: string } }).api?.docsUrl ??
    adapter.docsUrl;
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

  const leadTime = meta.approvalLeadTime;
  if (leadTime) console.log(`\nAPI access lead time: ${leadTime}`);

  const notes =
    meta.notes ??
    (adapter as { api?: { notes?: string } }).api?.notes;
  if (notes) console.log(`Note: ${notes}`);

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