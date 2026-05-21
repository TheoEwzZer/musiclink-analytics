import type { SpotifyTrackSearchResult } from "@musiclink/shared";
import { UpstreamError } from "../lib/errors";
import { mockGetTrack, mockSearchTracks } from "./spotifyMock";
import type { SpotifyConfig } from "../config/env";

interface SpotifyTrackApi {
  id: string;
  name: string;
  album?: {
    name?: string;
    images?: Array<{ url: string; width?: number; height?: number }>;
  };
  artists?: Array<{ name: string }>;
  duration_ms?: number;
  external_urls?: { spotify?: string };
}

interface SpotifySearchResponse {
  tracks?: { items?: SpotifyTrackApi[] };
}

export interface SpotifyService {
  mode: SpotifyConfig["mode"];
  searchTracks: (
    query: string,
    limit?: number,
  ) => Promise<SpotifyTrackSearchResult[]>;
  getTrack: (spotifyTrackId: string) => Promise<SpotifyTrackSearchResult>;
}

interface CachedToken {
  token: string;
  expiresAt: number;
}

function pickCover(track: SpotifyTrackApi): string {
  const images = track.album?.images ?? [];
  const ordered = [...images].sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
  return ordered[0]?.url ?? `https://open.spotify.com/track/${track.id}`;
}

function mapTrack(track: SpotifyTrackApi): SpotifyTrackSearchResult {
  return {
    spotifyTrackId: track.id,
    title: track.name,
    artist: track.artists?.map((a) => a.name).join(", ") ?? "Inconnu",
    album: track.album?.name ?? null,
    coverUrl: pickCover(track),
    spotifyUrl:
      track.external_urls?.spotify ??
      `https://open.spotify.com/track/${track.id}`,
    durationMs: track.duration_ms ?? null,
  };
}

export function createSpotifyService(config: SpotifyConfig): SpotifyService {
  if (config.mode === "mock") {
    return {
      mode: "mock",
      async searchTracks(query: string, limit = 10) {
        return mockSearchTracks(query, limit);
      },
      async getTrack(spotifyTrackId: string) {
        const result = mockGetTrack(spotifyTrackId);
        if (!result) throw new UpstreamError("Track introuvable (mock)");
        return result;
      },
    };
  }

  let cachedToken: CachedToken | null = null;

  async function getAccessToken(): Promise<string> {
    if (config.mode === "static_token") {
      return config.accessToken!;
    }
    if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
      return cachedToken.token;
    }
    const credentials = Buffer.from(
      `${config.clientId}:${config.clientSecret}`,
    ).toString("base64");
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    if (!res.ok) {
      throw new UpstreamError(
        `Échec récupération token Spotify (${res.status})`,
      );
    }
    const payload = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!payload.access_token) {
      throw new UpstreamError("Réponse token Spotify invalide");
    }
    cachedToken = {
      token: payload.access_token,
      expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000,
    };
    return cachedToken.token;
  }

  async function authedFetch(url: string): Promise<Response> {
    const token = await getAccessToken();
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 && config.mode === "client_credentials") {
      cachedToken = null;
      const retryToken = await getAccessToken();
      return fetch(url, { headers: { Authorization: `Bearer ${retryToken}` } });
    }
    return res;
  }

  return {
    mode: config.mode,
    async searchTracks(query: string, limit = 10) {
      const url = new URL("https://api.spotify.com/v1/search");
      url.searchParams.set("q", query);
      url.searchParams.set("type", "track");
      url.searchParams.set("limit", String(limit));
      const res = await authedFetch(url.toString());
      if (!res.ok) {
        throw new UpstreamError(`Spotify search a échoué (${res.status})`);
      }
      const data = (await res.json()) as SpotifySearchResponse;
      return (data.tracks?.items ?? []).map(mapTrack);
    },
    async getTrack(spotifyTrackId: string) {
      const url = `https://api.spotify.com/v1/tracks/${encodeURIComponent(spotifyTrackId)}`;
      const res = await authedFetch(url);
      if (!res.ok) {
        throw new UpstreamError(`Spotify getTrack a échoué (${res.status})`);
      }
      const data = (await res.json()) as SpotifyTrackApi;
      return mapTrack(data);
    },
  };
}
