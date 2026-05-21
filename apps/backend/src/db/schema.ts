import type { Generated } from "kysely";
import type { EventType, Platform } from "@musiclink/shared";

export interface MusicLinksTable {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  spotifyUrl: string;
  appleMusicUrl: string | null;
  deezerUrl: string | null;
  youtubeUrl: string | null;
  soundcloudUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MusicLinkEventsTable {
  id: string;
  musicLinkId: string;
  eventType: EventType;
  platform: Platform | null;
  metadata: string | null;
  createdAt: string;
}

export interface KyselyMigrationTable {
  name: string;
  timestamp: Generated<string>;
}

export interface Database {
  music_links: MusicLinksTable;
  music_link_events: MusicLinkEventsTable;
}
