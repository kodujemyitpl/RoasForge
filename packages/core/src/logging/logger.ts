import { pino, type Logger } from "pino";

let root: Logger | undefined;

export function getLogger(name = "roasforge"): Logger {
  if (!root) {
    root = pino({
      name: "roasforge",
      level: process.env.ROASFORGE_LOG_LEVEL ?? "info",
      base: { service: "roasforge" },
      timestamp: pino.stdTimeFunctions.isoTime,
      redact: {
        paths: [
          "accessToken",
          "refreshToken",
          "password",
          "authorization",
          "headers.Authorization",
          "headers.authorization",
          "headers.Access-Token",
          "*.accessToken",
          "*.refreshToken",
          "*.clientSecret",
          "*.developerToken",
        ],
        censor: "[REDACTED]",
      },
    });
  }
  return root.child({ module: name });
}

export type { Logger };
