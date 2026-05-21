import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildTestContext, type TestContext } from "./helpers";

describe("search endpoint (mock)", () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await buildTestContext();
  });

  afterEach(async () => {
    await ctx.close();
  });

  it("retourne des résultats filtrés par titre", async () => {
    const res = await ctx.app.inject({
      method: "GET",
      url: "/api/search/spotify?query=Dance",
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.mode).toBe("mock");
    expect(body.items.length).toBeGreaterThan(0);
    expect(
      body.items.some((t: { title: string }) =>
        t.title.toLowerCase().includes("dance"),
      ),
    ).toBe(true);
  });

  it("400 si query manquante", async () => {
    const res = await ctx.app.inject({
      method: "GET",
      url: "/api/search/spotify",
    });
    expect(res.statusCode).toBe(400);
  });
});
