export const PLATFORMS = [
  "spotify",
  "apple_music",
  "deezer",
  "youtube",
  "soundcloud",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  spotify: "Spotify",
  apple_music: "Apple Music",
  deezer: "Deezer",
  youtube: "YouTube",
  soundcloud: "SoundCloud",
};

export const EVENT_TYPES = ["page_view", "platform_click"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface MusicLink {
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

export interface MusicLinkWithStats extends MusicLink {
  totalViews: number;
  totalClicks: number;
}

export interface MusicLinkEvent {
  id: string;
  musicLinkId: string;
  eventType: EventType;
  platform: Platform | null;
  metadata: string | null;
  createdAt: string;
}

export interface SpotifyTrackSearchResult {
  spotifyTrackId: string;
  title: string;
  artist: string;
  album: string | null;
  coverUrl: string;
  spotifyUrl: string;
  durationMs: number | null;
}

export interface PlatformLinks {
  appleMusicUrl: string | null;
  deezerUrl: string | null;
  youtubeUrl: string | null;
  soundcloudUrl: string | null;
}

export interface DailyAnalyticsPoint {
  date: string;
  views: number;
  clicks: number;
}

export interface PlatformClickBreakdown {
  platform: Platform;
  clicks: number;
}

export interface MusicLinkReport {
  musicLinkId: string;
  totals: {
    views: number;
    clicks: number;
    ctr: number;
  };
  clicksByPlatform: PlatformClickBreakdown[];
  dailySeries: DailyAnalyticsPoint[];
}
