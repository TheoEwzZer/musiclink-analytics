import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildTestContext, type TestContext } from "./helpers";

describe("report endpoint", () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await buildTestContext();
  });

  afterEach(async () => {
    await ctx.close();
  });

  it("calcule totaux, CTR, breakdown plateformes et série 30 jours continue", async () => {
    const created = await ctx.app.inject({
      method: "POST",
      url: "/api/music-links",
      payload: { spotifyTrackId: "mock_track_5" },
    });
    const id = created.json().id;

    for (let i = 0; i < 4; i += 1) {
      const r = await ctx.app.inject({
        method: "POST",
        url: `/api/music-links/${id}/events`,
        payload: { eventType: "page_view" },
        remoteAddress: `192.168.1.${10 + i}`,
      });
      expect(r.statusCode).toBe(204);
    }
    for (const platform of ["spotify", "deezer", "spotify"]) {
      const r = await ctx.app.inject({
        method: "POST",
        url: `/api/music-links/${id}/events`,
        payload: { eventType: "platform_click", platform },
      });
      expect(r.statusCode).toBe(204);
    }

    const report = await ctx.app.inject({
      method: "GET",
      url: `/api/music-links/${id}/report`,
    });
    expect(report.statusCode).toBe(200);
    const body = report.json();

    expect(body.totals.views).toBe(4);
    expect(body.totals.clicks).toBe(3);
    expect(body.totals.ctr).toBeCloseTo(3 / 4, 5);

    const spotify = body.clicksByPlatform.find(
      (p: { platform: string }) => p.platform === "spotify",
    );
    const deezer = body.clicksByPlatform.find(
      (p: { platform: string }) => p.platform === "deezer",
    );
    const youtube = body.clicksByPlatform.find(
      (p: { platform: string }) => p.platform === "youtube",
    );
    expect(spotify.clicks).toBe(2);
    expect(deezer.clicks).toBe(1);
    expect(youtube.clicks).toBe(0);

    expect(body.dailySeries).toHaveLength(30);
    const last = body.dailySeries[body.dailySeries.length - 1];
    expect(last.views + last.clicks).toBeGreaterThanOrEqual(7);
    for (const point of body.dailySeries) {
      expect(point.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(point.views).toBeGreaterThanOrEqual(0);
      expect(point.clicks).toBeGreaterThanOrEqual(0);
    }
  });

  it("retourne 404 sur un id inconnu", async () => {
    const res = await ctx.app.inject({
      method: "GET",
      url: "/api/music-links/inexistant/report",
    });
    expect(res.statusCode).toBe(404);
  });
});
