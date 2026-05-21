import { sql } from "kysely";
import type {
  MusicLink,
  MusicLinkWithStats,
  RecordEventBody,
} from "@musiclink/shared";
import type { DbInstance } from "../db/client";
import { NotFoundError } from "../lib/errors";
import { newId } from "../lib/id";
import type { SpotifyService } from "./spotify";
import type { SoundchartsService } from "./soundcharts";

export interface MusicLinkService {
  listAll: () => Promise<MusicLinkWithStats[]>;
  getById: (id: string) => Promise<MusicLink>;
  createFromSpotifyId: (spotifyTrackId: string) => Promise<MusicLink>;
  recordEvent: (
    musicLinkId: string,
    body: RecordEventBody,
    ip?: string,
  ) => Promise<void>;
}

function nowIso(): string {
  return new Date().toISOString();
}

const recentViews = new Map<string, number>();
const PAGE_VIEW_TTL = 30_000;

export function createMusicLinkService(
  db: DbInstance,
  spotify: SpotifyService,
  soundcharts: SoundchartsService,
): MusicLinkService {
  return {
    async listAll(): Promise<MusicLinkWithStats[]> {
      const rows = await db
        .selectFrom("music_links as ml")
        .leftJoin("music_link_events as e", "e.musicLinkId", "ml.id")
        .select((eb) => [
          "ml.id",
          "ml.title",
          "ml.artist",
          "ml.coverUrl",
          "ml.spotifyUrl",
          "ml.appleMusicUrl",
          "ml.deezerUrl",
          "ml.youtubeUrl",
          "ml.soundcloudUrl",
          "ml.createdAt",
          "ml.updatedAt",
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN e.eventType='page_view' THEN 1 ELSE 0 END`,
            )
            .as("totalViews"),
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN e.eventType='platform_click' THEN 1 ELSE 0 END`,
            )
            .as("totalClicks"),
        ])
        .groupBy("ml.id")
        .orderBy("ml.createdAt", "desc")
        .limit(50)
        .execute();

      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        artist: row.artist,
        coverUrl: row.coverUrl,
        spotifyUrl: row.spotifyUrl,
        appleMusicUrl: row.appleMusicUrl,
        deezerUrl: row.deezerUrl,
        youtubeUrl: row.youtubeUrl,
        soundcloudUrl: row.soundcloudUrl,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        totalViews: Number(row.totalViews ?? 0),
        totalClicks: Number(row.totalClicks ?? 0),
      }));
    },

    async getById(id: string): Promise<MusicLink> {
      const row = await db
        .selectFrom("music_links")
        .selectAll()
        .where("id", "=", id)
        .executeTakeFirst();
      if (!row) throw new NotFoundError("MusicLink introuvable");
      return row;
    },

    async createFromSpotifyId(spotifyTrackId: string): Promise<MusicLink> {
      const existing = await db
        .selectFrom("music_links")
        .selectAll()
        .where(
          "spotifyUrl",
          "=",
          `https://open.spotify.com/track/${spotifyTrackId}`,
        )
        .executeTakeFirst();
      if (existing) {
        return existing;
      }
      const track = await spotify.getTrack(spotifyTrackId);
      const { links } = await soundcharts.getPlatformLinks(spotifyTrackId, {
        title: track.title,
        artist: track.artist,
      });

      const id = newId();
      const now = nowIso();
      const row = {
        id,
        title: track.title,
        artist: track.artist,
        coverUrl: track.coverUrl,
        spotifyUrl: track.spotifyUrl,
        appleMusicUrl: links.appleMusicUrl,
        deezerUrl: links.deezerUrl,
        youtubeUrl: links.youtubeUrl,
        soundcloudUrl: links.soundcloudUrl,
        createdAt: now,
        updatedAt: now,
      };
      await db.insertInto("music_links").values(row).execute();
      return row;
    },

    async recordEvent(
      musicLinkId: string,
      body: RecordEventBody,
      ip?: string,
    ): Promise<void> {
      if (body.eventType === "page_view" && ip) {
        const key = `${ip}:${musicLinkId}`;
        const lastView = recentViews.get(key);
        if (lastView && Date.now() - lastView < PAGE_VIEW_TTL) {
          return;
        }
        recentViews.set(key, Date.now());
      }

      const exists = await db
        .selectFrom("music_links")
        .select("id")
        .where("id", "=", musicLinkId)
        .executeTakeFirst();
      if (!exists) throw new NotFoundError("MusicLink introuvable");

      await db
        .insertInto("music_link_events")
        .values({
          id: newId(),
          musicLinkId,
          eventType: body.eventType,
          platform: body.platform ?? null,
          metadata: body.metadata ? JSON.stringify(body.metadata) : null,
          createdAt: nowIso(),
        })
        .execute();
    },
  };
}
