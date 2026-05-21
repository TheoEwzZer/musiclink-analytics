import type { PlatformLinks } from "@musiclink/shared";
import { slugify } from "../lib/slug";

export function mockPlatformLinks(
  title: string,
  artist: string,
): PlatformLinks {
  const titleSlug = slugify(title) || "track";
  const artistSlug = slugify(artist) || "artist";
  const combined = `${artistSlug}-${titleSlug}`;

  const searchQuery = encodeURIComponent(`${artist} ${title}`);
  const soundcloudQuery = encodeURIComponent(combined);

  return {
    appleMusicUrl: `https://music.apple.com/search?term=${searchQuery}`,
    deezerUrl: `https://www.deezer.com/search/${searchQuery}`,
    youtubeUrl: `https://www.youtube.com/results?search_query=${searchQuery}`,
    soundcloudUrl: `https://soundcloud.com/search?q=${soundcloudQuery}`,
  };
}
