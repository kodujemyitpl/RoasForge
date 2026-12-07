import { describe, expect, it } from "vitest";
import { ApiAccessNotes, MaturityStatus } from "./maturity.js";

describe("maturity schema", () => {
  it("parses maturity statuses", () => {
    expect(MaturityStatus.parse("stable")).toBe("stable");
    expect(MaturityStatus.parse("beta")).toBe("beta");
    expect(MaturityStatus.parse("import_only")).toBe("import_only");
  });

  it("parses api access notes", () => {
    const notes = ApiAccessNotes.parse({
      apiVersion: "v13",
      docsUrl: "https://example.com/docs",
      credentialsNeeded: ["TOKEN"],
      approvalLeadTime: "days",
      verifiedAgainstDocsAndFixtures: true,
    });
    expect(notes.liveAccountVerified).toBe(false);
  });
});
