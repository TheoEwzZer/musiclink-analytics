import { z } from "zod";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(here, "../..");
const repoRoot = path.resolve(backendRoot, "../..");

dotenv.config({ path: path.join(backendRoot, ".env") });
dotenv.config({ path: path.join(repoRoot, ".env") });

const rawSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  DATABASE_URL: z.string().default("./data/musiclink.sqlite"),
  SPOTIFY_ACCESS_TOKEN: z.string().optional(),
  SPOTIFY_CLIENT_ID: z.string().optional(),
  SPOTIFY_CLIENT_SECRET: z.string().optional(),
  SOUNDCHARTS_APP_ID: z.string().optional(),
  SOUNDCHARTS_API_TOKEN: z.string().optional(),
  CORS_ORIGIN: z.string().optional(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

const parsed = rawSchema.parse(process.env);

const databasePath = path.isAbsolute(parsed.DATABASE_URL)
  ? parsed.DATABASE_URL
  : path.resolve(backendRoot, parsed.DATABASE_URL);

export interface SpotifyConfig {
  mode: "static_token" | "client_credentials" | "mock";
  accessToken?: string;
  clientId?: string;
  clientSecret?: string;
}

export interface SoundchartsConfig {
  mode: "live" | "mock";
  appId?: string;
  apiToken?: string;
}

function resolveSpotifyConfig(): SpotifyConfig {
  if (parsed.SPOTIFY_ACCESS_TOKEN && parsed.SPOTIFY_ACCESS_TOKEN.length > 0) {
    return { mode: "static_token", accessToken: parsed.SPOTIFY_ACCESS_TOKEN };
  }
  if (parsed.SPOTIFY_CLIENT_ID && parsed.SPOTIFY_CLIENT_SECRET) {
    return {
      mode: "client_credentials",
      clientId: parsed.SPOTIFY_CLIENT_ID,
      clientSecret: parsed.SPOTIFY_CLIENT_SECRET,
    };
  }
  return { mode: "mock" };
}

function resolveSoundchartsConfig(): SoundchartsConfig {
  if (parsed.SOUNDCHARTS_APP_ID && parsed.SOUNDCHARTS_API_TOKEN) {
    return {
      mode: "live",
      appId: parsed.SOUNDCHARTS_APP_ID,
      apiToken: parsed.SOUNDCHARTS_API_TOKEN,
    };
  }
  return { mode: "mock" };
}

export const env = {
  port: parsed.PORT,
  host: parsed.HOST,
  databasePath,
  nodeEnv: parsed.NODE_ENV,
  corsOrigin:
    parsed.CORS_ORIGIN && parsed.CORS_ORIGIN.length > 0
      ? parsed.CORS_ORIGIN
      : true,
  spotify: resolveSpotifyConfig(),
  soundcharts: resolveSoundchartsConfig(),
} as const;

export type AppEnv = typeof env;
