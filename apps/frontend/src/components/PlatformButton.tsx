import { ActionIcon, Box, Group, Text, UnstyledButton } from "@mantine/core";
import {
  IconBrandApple,
  IconBrandDeezer,
  IconBrandSoundcloud,
  IconBrandSpotify,
  IconBrandYoutube,
  IconMusic,
  IconPlayerPlayFilled,
} from "@tabler/icons-react";
import type { Platform } from "@musiclink/shared";
import { PLATFORM_COLOR, PLATFORM_LABEL } from "../lib/platforms";

interface PlatformButtonProps {
  platform: Platform;
  url: string;
  onClick: () => void;
}

function iconFor(platform: Platform) {
  switch (platform) {
    case "spotify":
      return <IconBrandSpotify size={20} />;
    case "apple_music":
      return <IconBrandApple size={20} />;
    case "youtube":
      return <IconBrandYoutube size={20} />;
    case "soundcloud":
      return <IconBrandSoundcloud size={20} />;
    case "deezer":
      return <IconBrandDeezer size={20} />;
    default:
      return <IconMusic size={20} />;
  }
}

export function PlatformButton({
  platform,
  url,
  onClick,
}: Readonly<PlatformButtonProps>) {
  const color = PLATFORM_COLOR[platform];
  return (
    <UnstyledButton
      component="a"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      w="100%"
      px="md"
      py="xs"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        borderRadius: 14,
        border: "1px solid rgba(255, 255, 255, 0.08)",
        transition: "background-color 150ms, transform 150ms",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.06)";
      }}
    >
      <Group justify="space-between" wrap="nowrap" gap="md">
        <Group gap="md" wrap="nowrap">
          <Box
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            {iconFor(platform)}
          </Box>
          <Text fw={700} c="white" size="md">
            {PLATFORM_LABEL[platform]}
          </Text>
        </Group>
        <ActionIcon
          component="span"
          size={36}
          radius="xl"
          variant="filled"
          color="dark.5"
          aria-label={`Écouter sur ${PLATFORM_LABEL[platform]}`}
          style={{ pointerEvents: "none" }}
        >
          <IconPlayerPlayFilled size={14} />
        </ActionIcon>
      </Group>
    </UnstyledButton>
  );
}
