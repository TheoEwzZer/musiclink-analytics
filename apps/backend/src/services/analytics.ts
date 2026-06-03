import { sql } from "kysely";
import type {
  DailyAnalyticsPoint,
  MusicLinkReport,
  Platform,
  PlatformClickBreakdown,
} from "@musiclink/shared";
import { PLATFORMS } from "@musiclink/shared";
import type { DbInstance } from "../db/client";
import { NotFoundError } from "../lib/errors";

const DAYS_WINDOW = 30;

function dayKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildContinuousSeries(
  rows: ReadonlyArray<{ date: string; views: number; clicks: number }>,
  windowDays = DAYS_WINDOW,
  now: Date = new Date(),
): DailyAnalyticsPoint[] {
  const byDate = new Map<string, { views: number; clicks: number }>();
  for (const row of rows) {
    byDate.set(row.date, {
      views: Number(row.views),
      clicks: Number(row.clicks),
    });
  }

  const series: DailyAnalyticsPoint[] = [];
  const baseUtcMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  for (let i = windowDays - 1; i >= 0; i -= 1) {
    const d = new Date(baseUtcMs - i * 86_400_000);
    const key = dayKey(d);
    const found = byDate.get(key);
    series.push({
      date: key,
      views: found?.views ?? 0,
      clicks: found?.clicks ?? 0,
    });
  }
  return series;
}

export function createAnalyticsService(db: DbInstance) {
  return {
    buildContinuousSeries,

    async getReport(musicLinkId: string): Promise<MusicLinkReport> {
      const exists = await db
        .selectFrom("music_links")
        .select("id")
        .where("id", "=", musicLinkId)
        .executeTakeFirst();
      if (!exists) throw new NotFoundError("MusicLink introuvable");

      const totalsRow = await db
        .selectFrom("music_link_events")
        .select((eb) => [
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN eventType='page_view' THEN 1 ELSE 0 END`,
            )
            .as("views"),
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN eventType='platform_click' THEN 1 ELSE 0 END`,
            )
            .as("clicks"),
        ])
        .where("musicLinkId", "=", musicLinkId)
        .executeTakeFirst();

      const views = Number(totalsRow?.views ?? 0);
      const clicks = Number(totalsRow?.clicks ?? 0);
      const ctr = views > 0 ? clicks / views : 0;

      const platformRows = await db
        .selectFrom("music_link_events")
        .select((eb) => ["platform", eb.fn.countAll<number>().as("clicks")])
        .where("musicLinkId", "=", musicLinkId)
        .where("eventType", "=", "platform_click")
        .where("platform", "is not", null)
        .groupBy("platform")
        .execute();

      const platformMap = new Map<Platform, number>();
      for (const row of platformRows) {
        if (
          row.platform &&
          (PLATFORMS as readonly string[]).includes(row.platform)
        ) {
          platformMap.set(row.platform, Number(row.clicks));
        }
      }
      const clicksByPlatform: PlatformClickBreakdown[] = PLATFORMS.map((p) => ({
        platform: p,
        clicks: platformMap.get(p) ?? 0,
      }));

      const now = new Date();
      const baseUtcMs = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
      );
      const windowStart = new Date(
        baseUtcMs - (DAYS_WINDOW - 1) * 86_400_000,
      ).toISOString();
      const dailyRows = await db
        .selectFrom("music_link_events")
        .select((eb) => [
          sql<string>`strftime('%Y-%m-%d', createdAt)`.as("date"),
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN eventType='page_view' THEN 1 ELSE 0 END`,
            )
            .as("views"),
          eb.fn
            .sum<number>(
              sql<number>`CASE WHEN eventType='platform_click' THEN 1 ELSE 0 END`,
            )
            .as("clicks"),
        ])
        .where("musicLinkId", "=", musicLinkId)
        .where("createdAt", ">=", windowStart)
        .groupBy(sql`strftime('%Y-%m-%d', createdAt)`)
        .execute();

      const dailySeries = buildContinuousSeries(
        dailyRows.map((r) => ({
          date: r.date,
          views: Number(r.views ?? 0),
          clicks: Number(r.clicks ?? 0),
        })),
        DAYS_WINDOW,
        now,
      );

      return {
        musicLinkId,
        totals: { views, clicks, ctr },
        clicksByPlatform,
        dailySeries,
      };
    },
  };
}
