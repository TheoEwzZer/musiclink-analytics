import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  createMusicLinkBodySchema,
  recordEventBodySchema,
} from "@musiclink/shared";
import type { MusicLinkService } from "../services/musicLinks";
import type { createAnalyticsService } from "../services/analytics";

const idParamSchema = z.object({
  id: z.string().min(1),
});

export interface MusicLinkRoutesDeps {
  musicLinks: MusicLinkService;
  analytics: ReturnType<typeof createAnalyticsService>;
}

export async function registerMusicLinkRoutes(
  app: FastifyInstance,
  deps: MusicLinkRoutesDeps,
): Promise<void> {
  app.get("/api/music-links", async () => {
    const items = await deps.musicLinks.listAll();
    return { items };
  });

  app.post("/api/music-links", async (request, reply) => {
    const body = createMusicLinkBodySchema.parse(request.body);
    const created = await deps.musicLinks.createFromSpotifyId(
      body.spotifyTrackId,
    );
    reply.code(201);
    return created;
  });

  app.get("/api/music-links/:id", async (request) => {
    const { id } = idParamSchema.parse(request.params);
    return deps.musicLinks.getById(id);
  });

  app.post("/api/music-links/:id/events", async (request, reply) => {
    const { id } = idParamSchema.parse(request.params);
    const body = recordEventBodySchema.parse(request.body ?? {});
    await deps.musicLinks.recordEvent(id, body, request.ip);
    reply.code(204);
    return null;
  });

  app.get("/api/music-links/:id/report", async (request) => {
    const { id } = idParamSchema.parse(request.params);
    return deps.analytics.getReport(id);
  });
}
