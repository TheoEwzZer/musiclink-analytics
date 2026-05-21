import type { PlatformLinks } from "@musiclink/shared";
import type { SoundchartsConfig } from "../config/env";
import { mockPlatformLinks } from "./soundchartsMock";

interface SongByPlatformResponse {
  object?: {
    uuid?: string;
  };
}

interface SoundchartsIdentifier {
  platformCode?: string;
  platformName?: string;
  identifier?: string;
  url?: string;
  default?: boolean;
}

interface SongIdentifiersResponse {
  items?: SoundchartsIdentifier[];
}

const PLATFORM_KEY_MAP: Record<string, keyof PlatformLinks> = {
  "apple-music": "appleMusicUrl",
  applemusic: "appleMusicUrl",
  apple_music: "appleMusicUrl",
  itunes: "appleMusicUrl",
  deezer: "deezerUrl",
  youtube: "youtubeUrl",
  "youtube-music": "youtubeUrl",
  soundcloud: "soundcloudUrl",
};

function urlForIdentifier(
  platformCode: string,
  identifier: string,
): string | null {
  switch (platformCode) {
    case "apple-music":
      return `https://music.apple.com/song/${encodeURIComponent(identifier)}`;
    case "deezer":
      return `https://www.deezer.com/track/${encodeURIComponent(identifier)}`;
    case "youtube":
      return `https://www.youtube.com/watch?v=${encodeURIComponent(identifier)}`;
    case "soundcloud":
      if (identifier.startsWith("http")) {
        return identifier;
      }
      return null;
    default:
      return null;
  }
}

export interface SoundchartsService {
  mode: SoundchartsConfig["mode"];
  getPlatformLinks: (
    spotifyTrackId: string,
    context: { title: string; artist: string },
  ) => Promise<{ links: PlatformLinks; source: "live" | "mock" }>;
}

export function createSoundchartsService(
  config: SoundchartsConfig,
  logger?: { warn: (msg: string) => void },
): SoundchartsService {
  if (config.mode === "mock") {
    return {
      mode: "mock",
      async getPlatformLinks(_spotifyTrackId, { title, artist }) {
        return { links: mockPlatformLinks(title, artist), source: "mock" };
      },
    };
  }

  const baseUrl = "https://customer.api.soundcharts.com";
  const headers = {
    "x-app-id": config.appId!,
    "x-api-key": config.apiToken!,
  };

  async function fetchUuid(spotifyTrackId: string): Promise<string | null> {
    const res = await fetch(
      `${baseUrl}/api/v2.25/song/by-platform/spotify/${encodeURIComponent(spotifyTrackId)}`,
      { headers },
    );
    if (res.status === 404 || res.status === 410 || res.status === 400) {
      return null;
    }
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as SongByPlatformResponse;
    return data.object?.uuid ?? null;
  }

  async function fetchIdentifiers(uuid: string): Promise<PlatformLinks | null> {
    const url = new URL(
      `${baseUrl}/api/v2/song/${encodeURIComponent(uuid)}/identifiers`,
    );
    url.searchParams.set("onlyDefault", "true");
    url.searchParams.set("limit", "100");
    const res = await fetch(url.toString(), { headers });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as SongIdentifiersResponse;
    const links: PlatformLinks = {
      appleMusicUrl: null,
      deezerUrl: null,
      youtubeUrl: null,
      soundcloudUrl: null,
    };

    for (const item of data.items ?? []) {
      const code = item.platformCode?.toLowerCase();
      if (!code) continue;
      const key = PLATFORM_KEY_MAP[code];
      if (!key || links[key]) continue;

      if (item.url?.startsWith("http")) {
        links[key] = item.url;
        continue;
      }
      if (item.identifier) {
        const built = urlForIdentifier(code, item.identifier);
        if (built) links[key] = built;
      }
    }
    return links;
  }

  return {
    mode: "live",
    async getPlatformLinks(spotifyTrackId, { title, artist }) {
      const emptyLinks: PlatformLinks = {
        appleMusicUrl: null,
        deezerUrl: null,
        youtubeUrl: null,
        soundcloudUrl: null,
      };

      try {
        const uuid = await fetchUuid(spotifyTrackId);
        if (!uuid) {
          return { links: emptyLinks, source: "live" };
        }
        const links = await fetchIdentifiers(uuid);
        if (!links) {
          return { links: emptyLinks, source: "live" };
        }
        const hasAny =
          links.appleMusicUrl ||
          links.deezerUrl ||
          links.youtubeUrl ||
          links.soundcloudUrl;
        if (!hasAny) {
          return { links: emptyLinks, source: "live" };
        }
        return { links, source: "live" };
      } catch (err) {
        return { links: emptyLinks, source: "live" };
      }
    },
  };
}
