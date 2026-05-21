import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildTestContext, type TestContext } from "./helpers";

describe("music-links endpoints", () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await buildTestContext();
  });

  afterEach(async () => {
    await ctx.close();
  });

  it("liste vide au démarrage", async () => {
    const res = await ctx.app.inject({
      method: "GET",
      url: "/api/music-links",
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ items: [] });
  });

  it("crée un MusicLink depuis un spotifyTrackId (mock)", async () => {
    const res = await ctx.app.inject({
      method: "POST",
      url: "/api/music-links",
      payload: { spotifyTrackId: "mock_track_1" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.id).toBeTruthy();
    expect(body.title).toBe("Bad Guy");
    expect(body.artist).toBe("Billie Eilish");
    expect(body.spotifyUrl).toContain("mock_track_1");
    expect(body.appleMusicUrl).toContain("music.apple.com");
    expect(body.deezerUrl).toContain("deezer.com");
  });

  it("400 si spotifyTrackId manquant", async () => {
    const res = await ctx.app.inject({
      method: "POST",
      url: "/api/music-links",
      payload: {},
    });
    expect(res.statusCode).toBe(400);
  });

  it("retourne 404 sur un id inconnu", async () => {
    const res = await ctx.app.inject({
      method: "GET",
      url: "/api/music-links/inconnu",
    });
    expect(res.statusCode).toBe(404);
  });

  it("enregistre un page_view et le compte dans la liste", async () => {
    const created = await ctx.app.inject({
      method: "POST",
      url: "/api/music-links",
      payload: { spotifyTrackId: "mock_track_2" },
    });
    const id = created.json().id;

    const evtRes = await ctx.app.inject({
      method: "POST",
      url: `/api/music-links/${id}/events`,
      payload: { eventType: "page_view" },
    });
    expect(evtRes.statusCode).toBe(204);

    const list = await ctx.app.inject({
      method: "GET",
      url: "/api/music-links",
    });
    const item = list.json().items.find((i: { id: string }) => i.id === id);
    expect(item.totalViews).toBe(1);
    expect(item.totalClicks).toBe(0);
  });

  it("refuse un platform_click sans platform", async () => {
    const created = await ctx.app.inject({
      method: "POST",
      url: "/api/music-links",
      payload: { spotifyTrackId: "mock_track_3" },
    });
    const id = created.json().id;

    const evtRes = await ctx.app.inject({
      method: "POST",
      url: `/api/music-links/${id}/events`,
      payload: { eventType: "platform_click" },
    });
    expect(evtRes.statusCode).toBe(400);
  });
});
