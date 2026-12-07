import { describe, expect, it } from "vitest";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_GUARDRAILS, loadGuardrails } from "./load.js";

describe("loadGuardrails", () => {
  it("returns defaults when path missing", () => {
    expect(loadGuardrails("/no/such/file.yaml")).toEqual(DEFAULT_GUARDRAILS);
    expect(loadGuardrails()).toEqual(DEFAULT_GUARDRAILS);
  });

  it("parses YAML guardrails file", () => {
    const dir = mkdtempSync(join(tmpdir(), "rf-gr-"));
    const path = join(dir, "g.yaml");
    writeFileSync(
      path,
      `version: 1\nmaxBudgetChangePercent: 10\nkillSwitch: true\nrequireExplicitApproval: true\n`,
    );
    const g = loadGuardrails(path);
    expect(g.maxBudgetChangePercent).toBe(10);
    expect(g.killSwitch).toBe(true);
    rmSync(dir, { recursive: true, force: true });
  });
});
