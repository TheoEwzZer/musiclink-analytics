import { Modal } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import type { SpotifyTrackSearchResult } from "@musiclink/shared";
import { useCreateMusicLink } from "../api/musicLinks";
import { SpotifySearchInput } from "./SpotifySearchInput";

interface CreateLinkModalProps {
  opened: boolean;
  onClose: () => void;
}

export function CreateLinkModal({
  opened,
  onClose,
}: Readonly<CreateLinkModalProps>) {
  const create = useCreateMusicLink();

  const handleSelect = async (track: SpotifyTrackSearchResult) => {
    try {
      const created = await create.mutateAsync(track.spotifyTrackId);
      notifications.show({
        title: "MusicLink créé",
        message: `${created.title} - ${created.artist}`,
        color: "violet",
      });
      onClose();
    } catch (err) {
      notifications.show({
        title: "Création impossible",
        message: (err as Error).message,
        color: "red",
      });
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Créer un MusicLink"
      size="lg"
      centered
    >
      <SpotifySearchInput onSelect={handleSelect} disabled={create.isPending} />
    </Modal>
  );
}
