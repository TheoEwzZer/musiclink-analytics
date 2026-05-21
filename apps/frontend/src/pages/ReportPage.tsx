import {
  Alert,
  Anchor,
  Breadcrumbs,
  Button,
  Group,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertCircle, IconArrowLeft } from "@tabler/icons-react";
import type * as React from "react";
import { Link, useParams } from "react-router-dom";
import { useMusicLink, useMusicLinkReport } from "../api/musicLinks";
import { AppShell } from "../components/AppShell";
import { KpiCards } from "../components/analytics/KpiCards";
import { TimeSeriesChart } from "../components/analytics/TimeSeriesChart";
import { PlatformBreakdown } from "../components/analytics/PlatformBreakdown";

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const link = useMusicLink(id);
  const report = useMusicLinkReport(id);

  let header: React.ReactNode = null;
  if (link.data) {
    header = (
      <Group justify="space-between" mb="lg" wrap="wrap">
        <Stack gap={0}>
          <Title order={2}>{link.data.title}</Title>
          <Text c="dimmed">{link.data.artist}</Text>
        </Stack>
        <Button
          component={Link}
          to={`/music-link/${link.data.id}`}
          variant="light"
        >
          Voir la page publique
        </Button>
      </Group>
    );
  } else if (link.isLoading) {
    header = <Skeleton h={48} mb="lg" />;
  } else {
    header = null;
  }

  return (
    <AppShell
      right={
        <Button
          component={Link}
          to="/"
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
        >
          Retour
        </Button>
      }
    >
      <Breadcrumbs mb="md">
        <Anchor component={Link} to="/">
          Dashboard
        </Anchor>
        <Text>Rapport</Text>
      </Breadcrumbs>

      {header}

      {(report.error ?? link.error) && (
        <Alert color="red" icon={<IconAlertCircle size={16} />} mb="md">
          {((report.error ?? link.error) as Error).message}
        </Alert>
      )}

      {report.isLoading && (
        <Stack gap="md">
          <Skeleton h={120} />
          <Skeleton h={320} />
          <Skeleton h={280} />
        </Stack>
      )}

      {report.data && (
        <Stack gap="lg">
          <KpiCards
            views={report.data.totals.views}
            clicks={report.data.totals.clicks}
            ctr={report.data.totals.ctr}
          />
          <TimeSeriesChart data={report.data.dailySeries} />
          <PlatformBreakdown data={report.data.clicksByPlatform} />
        </Stack>
      )}
    </AppShell>
  );
}
