import {
  Alert,
  Avatar,
  Badge,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconAlertCircle, IconSearch } from "@tabler/icons-react";
import { useState } from "react";
import type { SpotifyTrackSearchResult } from "@musiclink/shared";
import { useSpotifySearch } from "../api/search";

interface SpotifySearchInputProps {
  onSelect: (track: SpotifyTrackSearchResult) => void;
  disabled?: boolean;
}

export function SpotifySearchInput({
  onSelect,
  disabled,
}: Readonly<SpotifySearchInputProps>) {
  const [value, setValue] = useState("");
  const [debounced] = useDebouncedValue(value, 300);
  const search = useSpotifySearch(debounced);

  return (
    <Stack gap="sm">
      <TextInput
        autoFocus
        leftSection={<IconSearch size={16} />}
        placeholder="Rechercher un titre ou un artiste sur Spotify..."
        value={value}
        onChange={(e) => setValue(e.currentTarget.value)}
        disabled={disabled}
        rightSection={search.isFetching ? <Loader size="xs" /> : null}
      />

      {search.data?.mode === "mock" && debounced.length >= 2 && (
        <Badge variant="light" color="yellow" size="sm">
          Mode mock - configurez vos tokens Spotify dans .env pour des résultats
          réels
        </Badge>
      )}

      {search.error && (
        <Alert color="red" icon={<IconAlertCircle size={16} />}>
          Impossible de récupérer les résultats Spotify{" "}
          {search.error instanceof Error ? search.error.message : ""}
        </Alert>
      )}

      {search.data?.items.length === 0 && (
        <Text c="dimmed" size="sm">
          Aucun résultat pour « {debounced} »
        </Text>
      )}

      <Stack gap={4}>
        {search.data?.items.map((track) => (
          <UnstyledButton
            key={track.spotifyTrackId}
            onClick={() => onSelect(track)}
            disabled={disabled}
            p="xs"
            style={{
              borderRadius: 8,
              transition: "background 120ms",
            }}
            __vars={{
              "--hover-bg": "var(--mantine-color-default-hover)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background =
                "var(--mantine-color-default-hover)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <Group wrap="nowrap">
              <Avatar src={track.coverUrl} radius="sm" size={48} />
              <Stack gap={0} style={{ minWidth: 0 }}>
                <Text fw={500} truncate>
                  {track.title}
                </Text>
                <Text size="sm" c="dimmed" truncate>
                  {track.artist}
                  {track.album && ` - ${track.album}`}
                </Text>
              </Stack>
            </Group>
          </UnstyledButton>
        ))}
      </Stack>
    </Stack>
  );
}
