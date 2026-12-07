import { z } from "zod";

/** Honest public matrix status — never claim more than we ship. */
export const MaturityStatus = z.enum(["stable", "beta", "import_only"]);
export type MaturityStatus = z.infer<typeof MaturityStatus>;

export const ApiAccessNotes = z.object({
  /** Pinned official API version string, e.g. "v13", "v1.3", "2024-10" */
  apiVersion: z.string(),
  docsUrl: z.string().url(),
  /** What the merchant must obtain (developer token, app review, partner access). */
  credentialsNeeded: z.array(z.string()),
  /** Typical approval lead time, human-readable. */
  approvalLeadTime: z.string(),
  /** True when live API calls were verified against official docs + fixtures (not a live account). */
  verifiedAgainstDocsAndFixtures: z.boolean(),
  /** True only after a maintainer ran live smoke with a real account. */
  liveAccountVerified: z.boolean().default(false),
  notes: z.string().optional(),
});
export type ApiAccessNotes = z.infer<typeof ApiAccessNotes>;
