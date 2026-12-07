/** Typed error hierarchy for RoasForge — no stringly-typed failures. */

export type ErrorCode =
  | "AUTH_MISSING"
  | "AUTH_INVALID"
  | "AUTH_EXPIRED"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "VALIDATION"
  | "GUARDRAIL_BLOCKED"
  | "APPROVAL_REQUIRED"
  | "UNSUPPORTED_ACTION"
  | "HTTP_ERROR"
  | "PARSE_ERROR"
  | "CONFIG"
  | "STORAGE"
  | "IDEMPOTENCY"
  | "UNKNOWN";

export class RoasForgeError extends Error {
  readonly code: ErrorCode;
  readonly platform?: string;
  readonly status?: number;
  readonly retryable: boolean;
  readonly details?: Record<string, unknown>;

  constructor(
    code: ErrorCode,
    message: string,
    opts: {
      platform?: string;
      status?: number;
      retryable?: boolean;
      details?: Record<string, unknown>;
      cause?: unknown;
    } = {},
  ) {
    super(message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
    this.name = "RoasForgeError";
    this.code = code;
    this.platform = opts.platform;
    this.status = opts.status;
    this.retryable = opts.retryable ?? false;
    this.details = opts.details;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      platform: this.platform,
      status: this.status,
      retryable: this.retryable,
      details: this.details,
    };
  }
}

export function isRoasForgeError(err: unknown): err is RoasForgeError {
  return err instanceof RoasForgeError;
}

export function mapHttpStatus(
  status: number,
  body: string,
  platform?: string,
): RoasForgeError {
  if (status === 401 || status === 403) {
    return new RoasForgeError("AUTH_INVALID", `Auth failed (${status}): ${body.slice(0, 200)}`, {
      platform,
      status,
      retryable: false,
    });
  }
  if (status === 404) {
    return new RoasForgeError("NOT_FOUND", `Not found: ${body.slice(0, 200)}`, {
      platform,
      status,
      retryable: false,
    });
  }
  if (status === 429) {
    return new RoasForgeError("RATE_LIMITED", `Rate limited: ${body.slice(0, 200)}`, {
      platform,
      status,
      retryable: true,
    });
  }
  if (status >= 500) {
    return new RoasForgeError("HTTP_ERROR", `Server error ${status}: ${body.slice(0, 200)}`, {
      platform,
      status,
      retryable: true,
    });
  }
  return new RoasForgeError("HTTP_ERROR", `HTTP ${status}: ${body.slice(0, 200)}`, {
    platform,
    status,
    retryable: false,
  });
}
