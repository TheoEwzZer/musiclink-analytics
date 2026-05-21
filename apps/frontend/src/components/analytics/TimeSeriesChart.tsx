import { Card, Title } from "@mantine/core";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyAnalyticsPoint } from "@musiclink/shared";
import { formatShortDate } from "../../lib/format";

interface TimeSeriesChartProps {
  data: DailyAnalyticsPoint[];
}

export function TimeSeriesChart({ data }: Readonly<TimeSeriesChartProps>) {
  const formatted = data.map((p) => ({ ...p, label: formatShortDate(p.date) }));
  return (
    <Card padding="lg" radius="md" withBorder>
      <Title order={4} mb="md">
        Évolution sur 30 jours
      </Title>
      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer>
          <LineChart
            data={formatted}
            margin={{ top: 8, right: 16, bottom: 8, left: -16 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="views"
              name="Vues"
              stroke="#7048e8"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="clicks"
              name="Clics"
              stroke="#e64980"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
