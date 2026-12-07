import { isRoasForgeError, type RoasForgeError } from "@roasforge/core";

export function formatRoasForgeError(err: RoasForgeError): string {
  const parts = [`[${err.code}] ${err.message}`];
  if (err.platform) parts.push(`platform=${err.platform}`);
  if (err.retryable) parts.push("(retryable)");
  return parts.join(" ");
}

export function logCliError(err: unknown): void {
  if (isRoasForgeError(err)) {
    console.error(formatRoasForgeError(err));
    return;
  }
  console.error(err instanceof Error ? err.message : String(err));
}