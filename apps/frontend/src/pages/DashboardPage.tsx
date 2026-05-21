import {
  Alert,
  Button,
  Group,
  SimpleGrid,
  Skeleton,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAlertCircle, IconPlus } from "@tabler/icons-react";
import { AppShell } from "../components/AppShell";
import { CreateLinkModal } from "../components/CreateLinkModal";
import { EmptyState } from "../components/EmptyState";
import { MusicLinkCard } from "../components/MusicLinkCard";
import { useMusicLinks } from "../api/musicLinks";

const SKELETON_KEYS = ["sk-1", "sk-2", "sk-3", "sk-4", "sk-5", "sk-6"];

export function DashboardPage() {
  const [opened, { open, close }] = useDisclosure(false);
  const { data, isLoading, error, refetch, isFetching } = useMusicLinks();

  return (
    <AppShell
      right={
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={open}
          variant="filled"
        >
          Créer un MusicLink
        </Button>
      }
    >
      <Group justify="space-between" mb="lg">
        <Title order={2}>Mes MusicLinks</Title>
      </Group>

      {error && (
        <Alert color="red" icon={<IconAlertCircle size={16} />} mb="md">
          Impossible de charger les MusicLinks - {(error as Error).message}.{" "}
          <Button
            variant="subtle"
            size="compact-sm"
            onClick={() => refetch()}
            loading={isFetching}
          >
            Réessayer
          </Button>
        </Alert>
      )}

      {isLoading && (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} h={360} radius="md" />
          ))}
        </SimpleGrid>
      )}

      {!isLoading && data?.length === 0 && (
        <EmptyState
          title="Aucun MusicLink pour le moment"
          description="Commencez par rechercher un titre sur Spotify pour générer votre première page publique."
          action={
            <Button leftSection={<IconPlus size={16} />} onClick={open}>
              Créer mon premier MusicLink
            </Button>
          }
        />
      )}

      {!isLoading && data && data.length > 0 && (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
          {data.map((link) => (
            <MusicLinkCard key={link.id} link={link} />
          ))}
        </SimpleGrid>
      )}

      <CreateLinkModal opened={opened} onClose={close} />
    </AppShell>
  );
}
