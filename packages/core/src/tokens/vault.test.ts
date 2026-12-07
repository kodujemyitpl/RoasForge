import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deleteTokens, loadTokens, saveTokens, listVaultPlatforms } from "./vault.js";

describe("encrypted token vault", () => {
  let dir: string;
  const prev = { ...process.env };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rf-vault-"));
    process.env.ROASFORGE_VAULT_PATH = join(dir, "tokens.vault");
    process.env.ROASFORGE_VAULT_KEY = "test-key-for-unit-tests-only";
  });

  afterEach(() => {
    process.env = { ...prev };
    rmSync(dir, { recursive: true, force: true });
  });

  it("round-trips tokens without storing plaintext", () => {
    saveTokens({
      platform: "meta_ads",
      accessToken: "secret-token-xyz",
      refreshToken: "refresh-abc",
      updatedAt: new Date().toISOString(),
    });
    const loaded = loadTokens("meta_ads");
    expect(loaded?.accessToken).toBe("secret-token-xyz");
    expect(listVaultPlatforms()).toContain("meta_ads");
    const raw = readFileSync(process.env.ROASFORGE_VAULT_PATH!, "utf8");
    expect(raw).not.toContain("secret-token-xyz");
    deleteTokens("meta_ads");
    expect(loadTokens("meta_ads")).toBeNull();
  });
});
