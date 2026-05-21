import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  MusicLink,
  MusicLinkReport,
  MusicLinkWithStats,
  RecordEventBody,
} from "@musiclink/shared";
import { apiFetch } from "./client";

export const musicLinkKeys = {
  all: ["music-links"] as const,
  list: () => ["music-links", "list"] as const,
  detail: (id: string) => ["music-links", "detail", id] as const,
  report: (id: string) => ["music-links", "report", id] as const,
};

export function useMusicLinks() {
  return useQuery({
    queryKey: musicLinkKeys.list(),
    queryFn: () =>
      apiFetch<{ items: MusicLinkWithStats[] }>("/api/music-links"),
    select: (data) => data.items,
  });
}

export function useMusicLink(id: string | undefined) {
  return useQuery({
    queryKey: id ? musicLinkKeys.detail(id) : ["music-links", "detail", "none"],
    enabled: Boolean(id),
    queryFn: () => apiFetch<MusicLink>(`/api/music-links/${id}`),
  });
}

export function useMusicLinkReport(id: string | undefined) {
  return useQuery({
    queryKey: id ? musicLinkKeys.report(id) : ["music-links", "report", "none"],
    enabled: Boolean(id),
    queryFn: () => apiFetch<MusicLinkReport>(`/api/music-links/${id}/report`),
  });
}

export function useCreateMusicLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (spotifyTrackId: string) =>
      apiFetch<MusicLink>("/api/music-links", {
        method: "POST",
        body: JSON.stringify({ spotifyTrackId }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: musicLinkKeys.list() });
    },
  });
}

export function useTrackEvent(id: string | undefined) {
  return useMutation({
    mutationFn: async (body: RecordEventBody) => {
      if (!id) {
        return;
      }
      await apiFetch<void>(`/api/music-links/${id}/events`, {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
  });
}
