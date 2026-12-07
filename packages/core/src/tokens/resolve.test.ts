import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveAccessToken, saveTokens } from "./vault.js";

describe("resolveAccessToken", () => {
  let dir: string;
  const prev = { ...process.env };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rf-res-"));
    process.env = {
      ...prev,
      ROASFORGE_VAULT_PATH: join(dir, "t.vault"),
      ROASFORGE_VAULT_KEY: "unit-test-key",
    };
    delete process.env.META_ACCESS_TOKEN;
  });

  afterEach(() => {
    process.env = { ...prev };
    rmSync(dir, { recursive: true, force: true });
  });

  it("prefers env over vault", () => {
    process.env.META_ACCESS_TOKEN = "from-env";
    saveTokens({
      platform: "meta_ads",
      accessToken: "from-vault",
      updatedAt: new Date().toISOString(),
    });
    expect(resolveAccessToken("meta_ads", ["META_ACCESS_TOKEN"])).toBe("from-env");
  });

  it("falls back to vault", () => {
    saveTokens({
      platform: "meta_ads",
      accessToken: "from-vault",
      updatedAt: new Date().toISOString(),
    });
    expect(resolveAccessToken("meta_ads", ["META_ACCESS_TOKEN"])).toBe("from-vault");
  });
});
