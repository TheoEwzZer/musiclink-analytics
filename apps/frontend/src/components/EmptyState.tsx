import { Center, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
}: Readonly<EmptyStateProps>) {
  return (
    <Center mih={240} py="xl">
      <Stack align="center" gap="sm" maw={420} ta="center">
        <Title order={3}>{title}</Title>
        {description && <Text c="dimmed">{description}</Text>}
        {action}
      </Stack>
    </Center>
  );
}
