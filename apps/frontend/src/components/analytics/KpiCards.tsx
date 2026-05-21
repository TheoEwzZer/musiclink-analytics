import {
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconClick, IconEye, IconPercentage } from "@tabler/icons-react";
import { formatNumber, formatPercent } from "../../lib/format";

interface KpiCardsProps {
  views: number;
  clicks: number;
  ctr: number;
}

interface KpiCardProps {
  label: string;
  value: string;
  icon: typeof IconEye;
  color: string;
}

function KpiCard({ label, value, icon: Icon, color }: Readonly<KpiCardProps>) {
  return (
    <Card padding="lg" radius="md" withBorder>
      <Group justify="space-between" align="flex-start">
        <Stack gap={4}>
          <Text size="sm" c="dimmed" tt="uppercase" fw={600}>
            {label}
          </Text>
          <Title order={2}>{value}</Title>
        </Stack>
        <ThemeIcon size={48} radius="md" variant="light" color={color}>
          <Icon size={26} />
        </ThemeIcon>
      </Group>
    </Card>
  );
}

export function KpiCards({ views, clicks, ctr }: Readonly<KpiCardsProps>) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
      <KpiCard
        label="Vues"
        value={formatNumber(views)}
        icon={IconEye}
        color="violet"
      />
      <KpiCard
        label="Clics"
        value={formatNumber(clicks)}
        icon={IconClick}
        color="grape"
      />
      <KpiCard
        label="CTR"
        value={formatPercent(ctr)}
        icon={IconPercentage}
        color="teal"
      />
    </SimpleGrid>
  );
}
