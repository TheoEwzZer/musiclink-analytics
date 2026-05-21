import {
  ActionIcon,
  Badge,
  Card,
  CopyButton,
  Group,
  Image,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  IconChartBar,
  IconCopy,
  IconExternalLink,
  IconEye,
  IconClick,
  IconCheck,
} from "@tabler/icons-react";
import { Link } from "react-router-dom";
import type { MusicLinkWithStats } from "@musiclink/shared";
import { formatDate, formatNumber } from "../lib/format";

interface MusicLinkCardProps {
  link: MusicLinkWithStats;
}

export function MusicLinkCard({ link }: Readonly<MusicLinkCardProps>) {
  const publicUrl = `${globalThis.location.origin}/music-link/${link.id}`;
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Card.Section>
        <Image
          src={link.coverUrl}
          height={200}
          alt={link.title}
          fallbackSrc="https://placehold.co/600x600?text=Cover"
        />
      </Card.Section>
      <Stack gap="xs" mt="md">
        <Group justify="space-between" wrap="nowrap">
          <Stack gap={0} style={{ minWidth: 0 }}>
            <Text fw={600} truncate>
              {link.title}
            </Text>
            <Text size="sm" c="dimmed" truncate>
              {link.artist}
            </Text>
          </Stack>
          <CopyButton value={publicUrl} timeout={1500}>
            {({ copied, copy }) => (
              <Tooltip
                label={copied ? "Copié !" : "Copier le lien public"}
                withArrow
              >
                <ActionIcon
                  variant="subtle"
                  onClick={copy}
                  aria-label="Copier l'URL"
                >
                  {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </Group>

        <Text size="xs" c="dimmed">
          Créé le {formatDate(link.createdAt)}
        </Text>

        <Group gap="xs">
          <Badge
            variant="light"
            color="violet"
            leftSection={<IconEye size={12} />}
          >
            {formatNumber(link.totalViews)} vues
          </Badge>
          <Badge
            variant="light"
            color="grape"
            leftSection={<IconClick size={12} />}
          >
            {formatNumber(link.totalClicks)} clics
          </Badge>
        </Group>

        <Group justify="space-between" mt="xs">
          <Tooltip label="Voir la page publique" withArrow>
            <ActionIcon
              size="lg"
              variant="light"
              component={Link}
              to={`/music-link/${link.id}`}
              aria-label="Voir la page publique"
            >
              <IconExternalLink size={18} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Voir le rapport analytics" withArrow>
            <ActionIcon
              size="lg"
              variant="light"
              color="violet"
              component={Link}
              to={`/music-link/${link.id}/report`}
              aria-label="Voir le rapport"
            >
              <IconChartBar size={18} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Stack>
    </Card>
  );
}
