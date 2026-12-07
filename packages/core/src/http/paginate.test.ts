import { describe, expect, it } from "vitest";
import { paginateAll } from "./client.js";

describe("paginateAll", () => {
  it("walks cursors until exhausted", async () => {
    const pages = [
      { items: [1, 2], nextCursor: "a" },
      { items: [3], nextCursor: "b" },
      { items: [4, 5] },
    ];
    let i = 0;
    const all = await paginateAll(async (cursor) => {
      const page = pages[i++]!;
      if (i > 1) expect(cursor).toBeTruthy();
      return page;
    });
    expect(all).toEqual([1, 2, 3, 4, 5]);
  });
});
