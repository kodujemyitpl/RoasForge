import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { RoasForgeError } from "../errors/types.js";
import { getLogger } from "../logging/logger.js";

const log = getLogger("vault");

export interface StoredTokenSet {
  platform: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  accountId?: string;
  extra?: Record<string, string>;
  updatedAt: string;
}

interface VaultFile {
  version: 1;
  entries: Record<string, string>; // platform -> encrypted blob
}

function vaultPath(): string {
  return (
    process.env.ROASFORGE_VAULT_PATH ??
    join(process.env.ROASFORGE_DATA_DIR ?? "./data", "tokens.vault")
  );
}

function deriveKey(): Buffer {
  const secret =
    process.env.ROASFORGE_VAULT_KEY ??
    process.env.ROASFORGE_MASTER_KEY ??
    // Local-dev fallback — still encrypted at rest, but warn.
    "roasforge-local-dev-key-change-me";
  if (!process.env.ROASFORGE_VAULT_KEY && !process.env.ROASFORGE_MASTER_KEY) {
    log.warn("ROASFORGE_VAULT_KEY not set — using local-dev key. Set a strong key for production.");
  }
  return createHash("sha256").update(secret).digest();
}

function encrypt(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

function decrypt(blob: string): string {
  const buf = Buffer.from(blob, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", deriveKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

function readVault(): VaultFile {
  const path = vaultPath();
  if (!existsSync(path)) return { version: 1, entries: {} };
  try {
    return JSON.parse(readFileSync(path, "utf8")) as VaultFile;
  } catch (err) {
    throw new RoasForgeError("STORAGE", `Failed to read vault at ${path}`, {
      cause: err,
    });
  }
}

function writeVault(file: VaultFile): void {
  const path = vaultPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(file, null, 2), { mode: 0o600 });
}

export function saveTokens(tokens: StoredTokenSet): void {
  const vault = readVault();
  vault.entries[tokens.platform] = encrypt(
    JSON.stringify({ ...tokens, updatedAt: new Date().toISOString() }),
  );
  writeVault(vault);
  log.info({ platform: tokens.platform }, "tokens.saved");
}

export function loadTokens(platform: string): StoredTokenSet | null {
  const vault = readVault();
  const blob = vault.entries[platform];
  if (!blob) return null;
  try {
    return JSON.parse(decrypt(blob)) as StoredTokenSet;
  } catch (err) {
    throw new RoasForgeError("STORAGE", `Failed to decrypt tokens for ${platform}`, {
      platform,
      cause: err,
    });
  }
}

export function deleteTokens(platform: string): void {
  const vault = readVault();
  delete vault.entries[platform];
  writeVault(vault);
}

export function listVaultPlatforms(): string[] {
  return Object.keys(readVault().entries);
}

/** Resolve token: env var first, then encrypted vault. */
export function resolveAccessToken(
  platform: string,
  envKeys: string[],
  env: NodeJS.ProcessEnv = process.env,
): string | undefined {
  for (const key of envKeys) {
    const v = env[key];
    if (v) return v;
  }
  return loadTokens(platform)?.accessToken;
}
