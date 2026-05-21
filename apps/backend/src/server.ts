import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import { ZodError } from "zod";
import type { DbInstance } from "./db/client";
import { HttpError } from "./lib/errors";
import { createSpotifyService } from "./services/spotify";
import { createSoundchartsService } from "./services/soundcharts";
import { createMusicLinkService } from "./services/musicLinks";
import { createAnalyticsService } from "./services/analytics";
import { registerMusicLinkRoutes } from "./routes/musicLinks";
import { registerSearchRoutes } from "./routes/search";
import type { AppEnv } from "./config/env";

export interface BuildServerOptions {
  db: DbInstance;
  env: AppEnv;
}

export async function buildServer({
  db,
  env,
}: BuildServerOptions): Promise<FastifyInstance> {
  const app = Fastify({
    logger: env.nodeEnv === "test" ? false : { level: "info" },
    disableRequestLogging: env.nodeEnv === "test",
  });

  await app.register(cors, {
    origin: env.corsOrigin,
    credentials: false,
  });

  const spotify = createSpotifyService(env.spotify);
  const soundcharts = createSoundchartsService(env.soundcharts, {
    warn: (msg) => app.log.warn(msg),
  });
  const musicLinks = createMusicLinkService(db, spotify, soundcharts);
  const analytics = createAnalyticsService(db);

  app.get("/api/health", async () => ({
    status: "ok",
    spotifyMode: spotify.mode,
    soundchartsMode: soundcharts.mode,
    timestamp: new Date().toISOString(),
  }));

  await registerMusicLinkRoutes(app, { musicLinks, analytics });
  await registerSearchRoutes(app, { spotify });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      reply.status(400).send({
        error: "BAD_REQUEST",
        message: "Validation échouée",
        issues: error.issues,
      });
      return;
    }
    if (error instanceof HttpError) {
      reply.status(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
      return;
    }
    app.log.error({ err: error }, "Erreur non gérée");
    reply.status(500).send({
      error: "INTERNAL_ERROR",
      message: "Erreur interne du serveur",
    });
  });

  return app;
}
