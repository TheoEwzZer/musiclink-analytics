import {
  AppShell as MantineAppShell,
  Container,
  Group,
  Title,
} from "@mantine/core";
import { IconHeadphones } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ErrorBoundary } from "./ErrorBoundary";

interface AppShellProps {
  right?: ReactNode;
  children: ReactNode;
}

export function AppShell({ right, children }: Readonly<AppShellProps>) {
  return (
    <MantineAppShell header={{ height: 64 }} padding="md">
      <MantineAppShell.Header>
        <Container size="lg" h="100%">
          <Group h="100%" justify="space-between">
            <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
              <Group gap="xs">
                <IconHeadphones size={28} color="#7048e8" />
                <Title order={3}>MusicLink Analytics</Title>
              </Group>
            </Link>
            {right}
          </Group>
        </Container>
      </MantineAppShell.Header>
      <MantineAppShell.Main>
        <Container size="lg">
          <ErrorBoundary>{children}</ErrorBoundary>
        </Container>
      </MantineAppShell.Main>
    </MantineAppShell>
  );
}
