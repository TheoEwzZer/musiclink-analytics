import { Card, Group, Stack, Table, Text, Title } from "@mantine/core";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlatformClickBreakdown } from "@musiclink/shared";
import { PLATFORM_COLOR, PLATFORM_LABEL } from "../../lib/platforms";
import { formatNumber } from "../../lib/format";

interface PlatformBreakdownProps {
  data: PlatformClickBreakdown[];
}

export function PlatformBreakdown({ data }: Readonly<PlatformBreakdownProps>) {
  const total = data.reduce((acc, p) => acc + p.clicks, 0);
  const chartData = data.map((d) => ({
    platform: d.platform,
    label: PLATFORM_LABEL[d.platform],
    clicks: d.clicks,
  }));

  return (
    <Card padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <Title order={4}>Clics par plateforme</Title>
        <Text c="dimmed" size="sm">
          Total : {formatNumber(total)}
        </Text>
      </Group>

      <Stack gap="md">
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, bottom: 8, left: -16 }}
            >
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="clicks" radius={[4, 4, 0, 0]}>
                {chartData.map((d) => (
                  <Cell key={d.platform} fill={PLATFORM_COLOR[d.platform]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <Table striped withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Plateforme</Table.Th>
              <Table.Th ta="right">Clics</Table.Th>
              <Table.Th ta="right">Part</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.map((row) => (
              <Table.Tr key={row.platform}>
                <Table.Td>{PLATFORM_LABEL[row.platform]}</Table.Td>
                <Table.Td ta="right">{formatNumber(row.clicks)}</Table.Td>
                <Table.Td ta="right">
                  {total === 0
                    ? "—"
                    : `${((row.clicks / total) * 100).toFixed(1)}%`}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>
    </Card>
  );
}
