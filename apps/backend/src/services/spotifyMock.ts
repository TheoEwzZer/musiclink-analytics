import type { SpotifyTrackSearchResult } from "@musiclink/shared";

interface MockTrack {
  spotifyTrackId: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
}

const MOCK_TRACKS: readonly MockTrack[] = [
  {
    spotifyTrackId: "mock_track_1",
    title: "Bad Guy",
    artist: "Billie Eilish",
    album: "When We All Fall Asleep, Where Do We Go?",
    durationMs: 194_000,
  },
  {
    spotifyTrackId: "mock_track_2",
    title: "Dance Monkey",
    artist: "Tones and I",
    album: "The Kids Are Coming",
    durationMs: 209_000,
  },
  {
    spotifyTrackId: "mock_track_3",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    durationMs: 200_000,
  },
  {
    spotifyTrackId: "mock_track_4",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    durationMs: 203_000,
  },
  {
    spotifyTrackId: "mock_track_5",
    title: "Watermelon Sugar",
    artist: "Harry Styles",
    album: "Fine Line",
    durationMs: 174_000,
  },
  {
    spotifyTrackId: "mock_track_6",
    title: "Save Your Tears",
    artist: "The Weeknd",
    album: "After Hours",
    durationMs: 215_000,
  },
  {
    spotifyTrackId: "mock_track_7",
    title: "drivers license",
    artist: "Olivia Rodrigo",
    album: "SOUR",
    durationMs: 242_000,
  },
  {
    spotifyTrackId: "mock_track_8",
    title: "Peaches",
    artist: "Justin Bieber",
    album: "Justice",
    durationMs: 198_000,
  },
  {
    spotifyTrackId: "mock_track_9",
    title: "Stay",
    artist: "The Kid LAROI, Justin Bieber",
    album: "F*CK LOVE 3",
    durationMs: 141_000,
  },
  {
    spotifyTrackId: "mock_track_10",
    title: "Heat Waves",
    artist: "Glass Animals",
    album: "Dreamland",
    durationMs: 238_000,
  },
  {
    spotifyTrackId: "mock_track_11",
    title: "Shivers",
    artist: "Ed Sheeran",
    album: "=",
    durationMs: 207_000,
  },
  {
    spotifyTrackId: "mock_track_12",
    title: "As It Was",
    artist: "Harry Styles",
    album: "Harry's House",
    durationMs: 167_000,
  },
];

function coverFor(track: MockTrack): string {
  const hue = (track.title.length * 37) % 360;
  return `https://picsum.photos/seed/${encodeURIComponent(track.spotifyTrackId)}/600/600?hue=${hue}`;
}

function toResult(track: MockTrack): SpotifyTrackSearchResult {
  return {
    spotifyTrackId: track.spotifyTrackId,
    title: track.title,
    artist: track.artist,
    album: track.album,
    coverUrl: coverFor(track),
    spotifyUrl: `https://open.spotify.com/track/${track.spotifyTrackId}`,
    durationMs: track.durationMs,
  };
}

export function mockSearchTracks(
  query: string,
  limit = 10,
): SpotifyTrackSearchResult[] {
  const q = query.trim().toLowerCase();
  const filtered =
    q.length === 0
      ? MOCK_TRACKS.slice()
      : MOCK_TRACKS.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            t.album.toLowerCase().includes(q),
        );
  if (filtered.length === 0) {
    return MOCK_TRACKS.slice(0, Math.min(limit, 5)).map(toResult);
  }
  return filtered.slice(0, limit).map(toResult);
}

export function mockGetTrack(
  spotifyTrackId: string,
): SpotifyTrackSearchResult | null {
  const found = MOCK_TRACKS.find((t) => t.spotifyTrackId === spotifyTrackId);
  if (found) {
    return toResult(found);
  }
  return {
    spotifyTrackId,
    title: `Mock Track ${spotifyTrackId.slice(0, 6)}`,
    artist: "Mock Artist",
    album: "Mock Album",
    coverUrl: `https://picsum.photos/seed/${encodeURIComponent(spotifyTrackId)}/600/600`,
    spotifyUrl: `https://open.spotify.com/track/${spotifyTrackId}`,
    durationMs: 180_000,
  };
}
