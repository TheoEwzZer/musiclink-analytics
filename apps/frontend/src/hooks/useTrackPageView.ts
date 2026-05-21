import { useEffect } from "react";
import { useTrackEvent } from "../api/musicLinks";

const STORAGE_PREFIX = "mlpv:";
const TTL_MS = 30_000;

function recentlyTracked(id: string): boolean {
  try {
    const raw = globalThis.sessionStorage.getItem(`${STORAGE_PREFIX}${id}`);
    if (!raw) {
      return false;
    }
    const ts = Number.parseInt(raw, 10);
    if (Number.isNaN(ts)) {
      return false;
    }
    return Date.now() - ts < TTL_MS;
  } catch {
    return false;
  }
}

function markTracked(id: string): void {
  try {
    globalThis.sessionStorage.setItem(
      `${STORAGE_PREFIX}${id}`,
      String(Date.now()),
    );
  } catch {
    // sessionStorage indisponible : on continue silencieusement
  }
}

export function useTrackPageView(musicLinkId: string | undefined): void {
  const track = useTrackEvent(musicLinkId);
  useEffect(() => {
    if (!musicLinkId) {
      return;
    }
    if (recentlyTracked(musicLinkId)) {
      return;
    }
    markTracked(musicLinkId);
    track.mutate({ eventType: "page_view" });
  }, [musicLinkId]);
}
