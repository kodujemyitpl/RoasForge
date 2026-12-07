import { HttpClient, resolveAccessToken, RoasForgeError } from "@roasforge/core";
import type { ApiAccessNotes } from "@roasforge/core";

export function tokenOrThrow(
  platform: string,
  envKeys: string[],
  env: NodeJS.ProcessEnv = process.env,
): string {
  const token = resolveAccessToken(platform, envKeys, env);
  if (!token) {
    throw new RoasForgeError(
      "AUTH_MISSING",
      `Missing credentials for ${platform}. Set ${envKeys.join(" or ")} or run: roasforge connect ${platform}`,
      { platform },
    );
  }
  return token;
}

export function makeClient(
  platform: string,
  headers: Record<string, string>,
): HttpClient {
  return new HttpClient({ platform, defaultHeaders: headers, maxRetries: 4 });
}

export function apiNotes(
  partial: Omit<ApiAccessNotes, "liveAccountVerified" | "verifiedAgainstDocsAndFixtures"> &
    Partial<Pick<ApiAccessNotes, "liveAccountVerified" | "verifiedAgainstDocsAndFixtures">>,
): ApiAccessNotes {
  return {
    verifiedAgainstDocsAndFixtures: partial.verifiedAgainstDocsAndFixtures ?? true,
    liveAccountVerified: partial.liveAccountVerified ?? false,
    apiVersion: partial.apiVersion,
    docsUrl: partial.docsUrl,
    credentialsNeeded: partial.credentialsNeeded,
    approvalLeadTime: partial.approvalLeadTime,
    notes: partial.notes,
  };
}
