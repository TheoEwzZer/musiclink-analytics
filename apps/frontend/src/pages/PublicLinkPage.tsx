import {
  Alert,
  Box,
  Card,
  Center,
  Image,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useParams } from "react-router-dom";
import { useMusicLink, useTrackEvent } from "../api/musicLinks";
import { PlatformButton } from "../components/PlatformButton";
import { getPlatformEntries } from "../lib/platforms";
import { useTrackPageView } from "../hooks/useTrackPageView";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export function PublicLinkPage() {
  const { id } = useParams<{ id: string }>();
  const { data: link, isLoading, error } = useMusicLink(id);
  const trackEvent = useTrackEvent(id);
  useTrackPageView(id);
  useDocumentTitle(link ? `${link.title} - ${link.artist}` : null);

  if (isLoading) {
    return (
      <Center mih="100vh" bg="dark.9">
        <Loader color="violet" />
      </Center>
    );
  }

  if (error || !link) {
    return (
      <Center mih="100vh" p="md" bg="dark.9">
        <Alert color="red" icon={<IconAlertCircle size={16} />} maw={420}>
          {error ? (error as Error).message : "MusicLink introuvable"}
        </Alert>
      </Center>
    );
  }

  const entries = getPlatformEntries(link).filter((e) => e.url);

  return (
    <Box
      mih="100vh"
      style={{ position: "relative", backgroundColor: "#0a0a0f" }}
    >
      <Box
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: `url(${link.coverUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(48px) saturate(1.4)",
          transform: "scale(1.25)",
          zIndex: 0,
        }}
      />
      <Box
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.55)",
          zIndex: 1,
        }}
      />

      <Center mih="100vh" p="md" style={{ position: "relative", zIndex: 2 }}>
        <Card
          w={440}
          maw="100%"
          p="lg"
          radius="xl"
          style={{
            backgroundColor: "rgba(20, 20, 28, 0.82)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.05)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          }}
        >
          <Image
            src={link.coverUrl}
            radius="md"
            w="100%"
            alt={link.title}
            fallbackSrc="https://placehold.co/600x600?text=Cover"
            style={{ aspectRatio: "1 / 1", objectFit: "cover" }}
          />

          <Stack gap={4} mt="lg" mb="lg">
            <Title order={2} c="white" lh={1.1}>
              {link.title}
            </Title>
            <Text c="gray.4" size="lg">
              {link.artist}
            </Text>
          </Stack>

          <Stack gap="sm">
            {entries.map((entry) => (
              <PlatformButton
                key={entry.platform}
                platform={entry.platform}
                url={entry.url!}
                onClick={() => {
                  trackEvent.mutate({
                    eventType: "platform_click",
                    platform: entry.platform,
                  });
                }}
              />
            ))}
          </Stack>

          {entries.length === 0 && (
            <Text c="gray.4" ta="center" my="md">
              Aucune plateforme disponible pour ce titre.
            </Text>
          )}

          <Center mt="xl">
            <Text size="xs" c="gray.6">
              powered by MusicLink Analytics
            </Text>
          </Center>
        </Card>
      </Center>
    </Box>
  );
}
