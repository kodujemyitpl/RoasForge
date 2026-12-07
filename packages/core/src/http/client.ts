import { mapHttpStatus, RoasForgeError } from "../errors/types.js";
import { getLogger } from "../logging/logger.js";

export interface HttpRequest {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  /** Override default retries */
  retries?: number;
  /** Platform tag for error mapping */
  platform?: string;
  /** Skip JSON stringify */
  rawBody?: string;
}

export interface HttpResponse<T = unknown> {
  status: number;
  headers: Headers;
  data: T;
  rawText: string;
}

export interface HttpClientOptions {
  platform?: string;
  defaultHeaders?: Record<string, string>;
  maxRetries?: number;
  baseBackoffMs?: number;
  fetchImpl?: typeof fetch;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function buildUrl(url: string, query?: HttpRequest["query"]): string {
  if (!query) return url;
  const u = new URL(url);
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined) continue;
    u.searchParams.set(k, String(v));
  }
  return u.toString();
}

function retryAfterMs(headers: Headers, attempt: number, base: number): number {
  const ra = headers.get("retry-after");
  if (ra) {
    const asInt = Number(ra);
    if (Number.isFinite(asInt)) return asInt * 1000;
    const asDate = Date.parse(ra);
    if (!Number.isNaN(asDate)) return Math.max(0, asDate - Date.now());
  }
  const jitter = Math.random() * 250;
  return base * 2 ** attempt + jitter;
}

/**
 * Production HTTP client with exponential backoff, Retry-After support,
 * and typed RoasForgeError mapping.
 */
export class HttpClient {
  private readonly log = getLogger("http");
  private readonly fetchImpl: typeof fetch;
  private readonly maxRetries: number;
  private readonly baseBackoffMs: number;
  private readonly platform?: string;
  private readonly defaultHeaders: Record<string, string>;

  constructor(opts: HttpClientOptions = {}) {
    this.fetchImpl = opts.fetchImpl ?? fetch;
    this.maxRetries = opts.maxRetries ?? 4;
    this.baseBackoffMs = opts.baseBackoffMs ?? 400;
    this.platform = opts.platform;
    this.defaultHeaders = opts.defaultHeaders ?? {};
  }

  async request<T = unknown>(req: HttpRequest): Promise<HttpResponse<T>> {
    const platform = req.platform ?? this.platform;
    const retries = req.retries ?? this.maxRetries;
    const url = buildUrl(req.url, req.query);
    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const headers: Record<string, string> = {
          Accept: "application/json",
          ...this.defaultHeaders,
          ...req.headers,
        };
        let body: string | undefined;
        if (req.rawBody != null) {
          body = req.rawBody;
        } else if (req.body !== undefined) {
          headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
          body = JSON.stringify(req.body);
        }

        this.log.debug(
          { platform, method: req.method ?? "GET", url, attempt },
          "http.request",
        );

        const res = await this.fetchImpl(url, {
          method: req.method ?? "GET",
          headers,
          body,
        });
        const rawText = await res.text();
        let data: T;
        try {
          data = (rawText ? JSON.parse(rawText) : null) as T;
        } catch {
          data = rawText as unknown as T;
        }

        if (res.status === 429 || res.status >= 500) {
          if (attempt < retries) {
            const wait = retryAfterMs(res.headers, attempt, this.baseBackoffMs);
            this.log.warn(
              { platform, status: res.status, wait, attempt },
              "http.retry",
            );
            await sleep(wait);
            continue;
          }
          throw mapHttpStatus(res.status, rawText, platform);
        }

        if (!res.ok) {
          throw mapHttpStatus(res.status, rawText, platform);
        }

        return { status: res.status, headers: res.headers, data, rawText };
      } catch (err) {
        lastError = err;
        if (err instanceof RoasForgeError && !err.retryable) throw err;
        if (attempt >= retries) break;
        const wait = this.baseBackoffMs * 2 ** attempt;
        this.log.warn(
          { platform, attempt, err: String(err), wait },
          "http.network_retry",
        );
        await sleep(wait);
      }
    }

    if (lastError instanceof RoasForgeError) throw lastError;
    throw new RoasForgeError(
      "HTTP_ERROR",
      `Request failed after retries: ${String(lastError)}`,
      { platform, retryable: false, cause: lastError },
    );
  }

  get<T = unknown>(url: string, opts: Omit<HttpRequest, "url" | "method"> = {}) {
    return this.request<T>({ ...opts, url, method: "GET" });
  }

  post<T = unknown>(
    url: string,
    body?: unknown,
    opts: Omit<HttpRequest, "url" | "method" | "body"> = {},
  ) {
    return this.request<T>({ ...opts, url, method: "POST", body });
  }

  patch<T = unknown>(
    url: string,
    body?: unknown,
    opts: Omit<HttpRequest, "url" | "method" | "body"> = {},
  ) {
    return this.request<T>({ ...opts, url, method: "PATCH", body });
  }

  put<T = unknown>(
    url: string,
    body?: unknown,
    opts: Omit<HttpRequest, "url" | "method" | "body"> = {},
  ) {
    return this.request<T>({ ...opts, url, method: "PUT", body });
  }

  delete<T = unknown>(url: string, opts: Omit<HttpRequest, "url" | "method"> = {}) {
    return this.request<T>({ ...opts, url, method: "DELETE" });
  }
}

/** Paginate while `next` returns a URL or cursor. */
export async function paginateAll<T>(
  fetchPage: (
    cursor: string | undefined,
  ) => Promise<{ items: T[]; nextCursor?: string }>,
  maxPages = 100,
): Promise<T[]> {
  const out: T[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < maxPages; i++) {
    const page = await fetchPage(cursor);
    out.push(...page.items);
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return out;
}
