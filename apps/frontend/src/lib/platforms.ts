import type { MusicLink, Platform } from "@musiclink/shared";

export interface PlatformEntry {
  platform: Platform;
  label: string;
  color: string;
  url: string | null;
}

export const PLATFORMS_CONFIG: Record<
  Platform,
  { label: string; color: string; urlKey: keyof MusicLink }
> = {
  spotify: {
    label: "Spotify",
    color: "#1DB954",
    urlKey: "spotifyUrl",
  },
  apple_music: {
    label: "Apple Music",
    color: "#FA243C",
    urlKey: "appleMusicUrl",
  },
  deezer: {
    label: "Deezer",
    color: "#A238FF",
    urlKey: "deezerUrl",
  },
  youtube: {
    label: "YouTube",
    color: "#FF0000",
    urlKey: "youtubeUrl",
  },
  soundcloud: {
    label: "SoundCloud",
    color: "#FF5500",
    urlKey: "soundcloudUrl",
  },
};

export function getPlatformEntries(link: MusicLink): PlatformEntry[] {
  return (Object.keys(PLATFORMS_CONFIG) as Platform[]).map((platform) => {
    const config = PLATFORMS_CONFIG[platform];
    return {
      platform,
      label: config.label,
      color: config.color,
      url: link[config.urlKey],
    };
  });
}

export const PLATFORM_COLOR = Object.fromEntries(
  Object.entries(PLATFORMS_CONFIG).map(([key, val]) => [key, val.color]),
) as Record<Platform, string>;

export const PLATFORM_LABEL = Object.fromEntries(
  Object.entries(PLATFORMS_CONFIG).map(([key, val]) => [key, val.label]),
) as Record<Platform, string>;
