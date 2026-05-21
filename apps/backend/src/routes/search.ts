import type { FastifyInstance } from "fastify";
import { spotifySearchQuerySchema } from "@musiclink/shared";
import type { SpotifyService } from "../services/spotify";

export interface SearchRoutesDeps {
  spotify: SpotifyService;
}

export async function registerSearchRoutes(
  app: FastifyInstance,
  deps: SearchRoutesDeps,
): Promise<void> {
  app.get("/api/search/spotify", async (request) => {
    const query = spotifySearchQuerySchema.parse(request.query);
    const items = await deps.spotify.searchTracks(
      query.query,
      query.limit ?? 10,
    );
    return { items, mode: deps.spotify.mode };
  });
}
