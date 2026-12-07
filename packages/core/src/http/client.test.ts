import { describe, expect, it, vi } from "vitest";
import { HttpClient, paginateAll } from "./client.js";
import { RoasForgeError } from "../errors/types.js";

describe("HttpClient", () => {
  it("retries on 429 then succeeds", async () => {
    let n = 0;
    const fetchImpl = vi.fn(async () => {
      n += 1;
      if (n === 1) {
        return new Response("slow down", {
          status: 429,
          headers: { "retry-after": "0" },
        });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      maxRetries: 2,
      baseBackoffMs: 1,
      platform: "test",
    });
    const res = await client.get<{ ok: boolean }>("https://example.test/x");
    expect(res.data.ok).toBe(true);
    expect(n).toBe(2);
  });

  it("honors Retry-After HTTP-date and query skipping", async () => {
    let n = 0;
    const fetchImpl = vi.fn(async (url: string) => {
      n += 1;
      expect(url).toContain("a=1");
      expect(url).not.toContain("skip");
      if (n === 1) {
        const when = new Date(Date.now() - 1000).toUTCString();
        return new Response("wait", {
          status: 503,
          headers: { "retry-after": when },
        });
      }
      return new Response("", { status: 200 });
    });
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      maxRetries: 1,
      baseBackoffMs: 1,
    });
    const res = await client.get("https://example.test/x", {
      query: { a: 1, skip: undefined },
    });
    expect(res.status).toBe(200);
    expect(res.data).toBeNull();
  });

  it("maps 401 to AUTH_INVALID without retry loop exhaustion noise", async () => {
    const fetchImpl = vi.fn(
      async () => new Response("nope", { status: 401 }),
    );
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      maxRetries: 2,
      platform: "test",
    });
    await expect(client.get("https://example.test/x")).rejects.toBeInstanceOf(
      RoasForgeError,
    );
    try {
      await client.get("https://example.test/x");
    } catch (e) {
      expect((e as RoasForgeError).code).toBe("AUTH_INVALID");
      expect((e as RoasForgeError).retryable).toBe(false);
    }
  });

  it("posts JSON, patches, puts, deletes, and rawBody", async () => {
    const seen: Array<{ method: string; body: string | null }> = [];
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      seen.push({
        method: String(init?.method),
        body: init?.body == null ? null : String(init.body),
      });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      defaultHeaders: { "X-Test": "1" },
    });
    await client.post("https://example.test/p", { a: 1 });
    await client.patch("https://example.test/p", { b: 2 });
    await client.put("https://example.test/p", { c: 3 });
    await client.delete("https://example.test/p");
    await client.request({
      url: "https://example.test/raw",
      method: "POST",
      rawBody: "plain",
      headers: { "Content-Type": "text/plain" },
    });
    expect(seen.map((s) => s.method)).toEqual([
      "POST",
      "PATCH",
      "PUT",
      "DELETE",
      "POST",
    ]);
    expect(seen[0]!.body).toBe(JSON.stringify({ a: 1 }));
    expect(seen[4]!.body).toBe("plain");
  });

  it("retries network errors then wraps residual failure", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("boom");
    });
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      maxRetries: 1,
      baseBackoffMs: 1,
      platform: "net",
    });
    await expect(client.get("https://example.test/x")).rejects.toMatchObject({
      code: "HTTP_ERROR",
    });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("exhausts retries on persistent 500", async () => {
    const fetchImpl = vi.fn(
      async () => new Response("down", { status: 500 }),
    );
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      maxRetries: 1,
      baseBackoffMs: 1,
      platform: "test",
    });
    await expect(client.get("https://example.test/x")).rejects.toMatchObject({
      code: "HTTP_ERROR",
    });
  });

  it("returns non-JSON bodies as raw text data", async () => {
    const fetchImpl = vi.fn(
      async () => new Response("not-json", { status: 200 }),
    );
    const client = new HttpClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const res = await client.get("https://example.test/x");
    expect(res.data).toBe("not-json");
  });
});

describe("paginateAll", () => {
  it("stops when nextCursor is missing and respects maxPages", async () => {
    const pages = [
      { items: [1], nextCursor: "a" },
      { items: [2], nextCursor: "b" },
      { items: [3] },
    ];
    let i = 0;
    const out = await paginateAll(async () => pages[i++]!, 10);
    expect(out).toEqual([1, 2, 3]);

    i = 0;
    const capped = await paginateAll(
      async () => ({ items: [i++], nextCursor: "x" }),
      2,
    );
    expect(capped).toEqual([0, 1]);
  });
});
