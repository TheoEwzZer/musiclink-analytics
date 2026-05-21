import { useQuery } from "@tanstack/react-query";
import type { SpotifyTrackSearchResult } from "@musiclink/shared";
import { apiFetch } from "./client";

export interface SpotifySearchResponse {
  items: SpotifyTrackSearchResult[];
  mode: "mock" | "static_token" | "client_credentials";
}

export function useSpotifySearch(query: string) {
  const enabled = query.trim().length >= 2;
  return useQuery({
    queryKey: ["spotify-search", query],
    enabled,
    staleTime: 30_000,
    queryFn: () =>
      apiFetch<SpotifySearchResponse>(
        `/api/search/spotify?query=${encodeURIComponent(query)}&limit=10`,
      ),
  });
}
