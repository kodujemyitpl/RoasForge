import { createAdapter, listAdapters } from "@roasforge/adapters";
import { loadTokens, listVaultPlatforms } from "@roasforge/core";
import { resolveAdapterMeta } from "../resolve-platform.js";
import { STORE_META, createStore } from "@roasforge/stores";
import {
  PLATFORM_ENV_KEYS,
  PLATFORM_REQUIRED_SIGNALS,
  STORE_ENV_KEYS,
  envKeysPresent,
  envKeysMissing,
} from "../platform-credentials.js";

type LineStatus = "OK" | "FAIL" | "SKIP";

function printLine(status: LineStatus, label: string, detail: string, next?: string) {
  const tag = status === "OK" ? "OK" : status === "FAIL" ? "FAIL" : "SKIP";
  console.log(`${tag.padEnd(4)} ${label}`);
  console.log(`     ${detail}`);
  if (next) console.log(`     → ${next}`);
}

export async function runDoctor(opts: {
  platform?: string;
  json?: boolean;
}): Promise<number> {
  const env = process.env;
  const vaultPlatforms = new Set(listVaultPlatforms());
  let exitCode = 0;
  const results: {
    kind: "platform" | "store" | "vault";
    id: string;
    status: LineStatus;
    detail: string;
    next?: string;
  }[] = [];

  if (!env.ROASFORGE_VAULT_KEY && !env.ROASFORGE_MASTER_KEY) {
    printLine(
      "SKIP",
      "vault encryption",
      "ROASFORGE_VAULT_KEY not set — tokens use a local-dev key.",
      "Export ROASFORGE_VAULT_KEY before production.",
    );
  } else {
    printLine("OK", "vault encryption", "ROASFORGE_VAULT_KEY is set.");
  }

  const focusAdapter = opts.platform ? resolveAdapterMeta(opts.platform) : undefined;
  const focusStore =
    opts.platform && !focusAdapter
      ? STORE_META.find((s) => s.id === opts.platform)
      : undefined;
  if (opts.platform && !focusAdapter && !focusStore) {
    console.error(`Unknown platform or store "${opts.platform}". Try: roasforge platforms`);
    return 1;
  }
  const adapters = listAdapters().filter(
    (m) => !opts.platform || (focusAdapter && m.id === focusAdapter.id),
  );
  const checkStores = !opts.platform || Boolean(focusStore);

  for (const meta of adapters) {
    const envKeys =
      (meta.credentialsNeeded?.length ? meta.credentialsNeeded : null) ??
      (PLATFORM_ENV_KEYS[meta.id] ?? []);
    const required =
      PLATFORM_REQUIRED_SIGNALS[meta.id] ??
      (envKeys.length > 0 ? [envKeys[0]!] : []);

    const present = envKeysPresent(envKeys, env);
    const vaultEntry = loadTokens(meta.id);
    const hasVaultToken = Boolean(vaultEntry?.accessToken);
    const configured =
      hasVaultToken ||
      envKeysPresent(required, env).length > 0 ||
      vaultPlatforms.has(meta.id);

    if (
      (meta.maturity === "import_only" ||
        meta.capabilities.includes("import_only")) &&
      !configured
    ) {
      const line = {
        kind: "platform" as const,
        id: meta.id,
        status: "SKIP" as const,
        detail: `${meta.displayName}: import-only — use CSV.`,
        next: "roasforge import --file report.csv --platform " + meta.id,
      };
      results.push(line);
      if (!opts.json) {
        printLine(line.status, `platform:${meta.id}`, line.detail, line.next);
      }
      continue;
    }

    if (!configured) {
      const line = {
        kind: "platform" as const,
        id: meta.id,
        status: "SKIP" as const,
        detail: "No credentials in env or vault.",
        next: `roasforge connect ${meta.id}`,
      };
      results.push(line);
      if (!opts.json) printLine(line.status, `platform:${meta.id}`, line.detail, line.next);
      continue;
    }

    const missingRequired = hasVaultToken
      ? []
      : required.filter((k) => !env[k]?.trim());
    if (missingRequired.length > 0) {
      const line = {
        kind: "platform" as const,
        id: meta.id,
        status: "FAIL" as const,
        detail: `Missing: ${missingRequired.join(", ")}`,
        next: `roasforge connect ${meta.id}`,
      };
      results.push(line);
      exitCode = 1;
      if (!opts.json) printLine(line.status, `platform:${meta.id}`, line.detail, line.next);
      continue;
    }

    const tokenVia =
      present.length > 0
        ? `env (${present.length} var(s))`
        : hasVaultToken
          ? "encrypted vault"
          : "partial config";

    try {
      const adapter = createAdapter(meta.id);
      const auth = await adapter.auth();
      if (auth.authenticated) {
        const line = {
          kind: "platform" as const,
          id: meta.id,
          status: "OK" as const,
          detail: `${auth.message ?? "Authenticated."} (${tokenVia})`,
        };
        results.push(line);
        if (!opts.json) printLine(line.status, `platform:${meta.id}`, line.detail);
      } else {
        const line = {
          kind: "platform" as const,
          id: meta.id,
          status: "FAIL" as const,
          detail: auth.message ?? "Auth check failed.",
          next: `roasforge connect ${meta.id}`,
        };
        results.push(line);
        exitCode = 1;
        if (!opts.json) printLine(line.status, `platform:${meta.id}`, line.detail, line.next);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const line = {
        kind: "platform" as const,
        id: meta.id,
        status: "FAIL" as const,
        detail: msg.replace(/Bearer\s+\S+/gi, "[redacted]"),
        next: `roasforge connect ${meta.id}`,
      };
      results.push(line);
      exitCode = 1;
      if (!opts.json) printLine(line.status, `platform:${meta.id}`, line.detail, line.next);
    }
  }

  if (!checkStores) {
    if (opts.json) {
      console.log(JSON.stringify({ results, exitCode }, null, 2));
    } else {
      console.log("\nDoctor finished. Nothing above printed secret values.");
    }
    return exitCode;
  }

  for (const store of STORE_META) {
    if (focusStore && store.id !== focusStore.id) continue;
    if (store.tier === "stub" || store.id === "csv") {
      if (!opts.json) {
        printLine(
          "SKIP",
          `store:${store.id}`,
          store.tier === "csv" ? "CSV orders — no API keys." : "Stub connector.",
        );
      }
      continue;
    }

    const keys = STORE_ENV_KEYS[store.id] ?? [];
    const present = envKeysPresent(keys, env);
    if (present.length === 0) {
      if (!opts.json) {
        printLine(
          "SKIP",
          `store:${store.id}`,
          "Not configured.",
          `Set ${keys.join(", ")} or use CSV orders.`,
        );
      }
      continue;
    }

    const missing = envKeysMissing(keys, env);
    if (missing.length > 0) {
      exitCode = 1;
      if (!opts.json) {
        printLine(
          "FAIL",
          `store:${store.id}`,
          `Missing: ${missing.join(", ")}`,
          `Set all of: ${keys.join(", ")}`,
        );
      }
      continue;
    }

    const connector = createStore(store.id, env);
    if (connector) {
      if (!opts.json) {
        printLine("OK", `store:${store.id}`, `${store.displayName} env looks complete.`);
      }
    } else {
      exitCode = 1;
      if (!opts.json) {
        printLine(
          "FAIL",
          `store:${store.id}`,
          "Env vars set but connector could not be created.",
        );
      }
    }
  }

  if (opts.json) {
    console.log(JSON.stringify({ results, exitCode }, null, 2));
  } else {
    console.log("\nDoctor finished. Nothing above printed secret values.");
  }

  return exitCode;
}